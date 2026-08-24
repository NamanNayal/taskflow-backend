# System Architecture & Data Flow

##  High-Level Architecture
TaskFlow uses a cleanly separated, service-oriented monolithic architecture. The system is divided into two primary isolated processes running via Docker:
1. **API Service:** Handles all incoming HTTP requests, middleware validation, database reads/writes, and enqueues background jobs.
2. **Worker Service:** A dedicated Node.js process using BullMQ that listens to Redis for background tasks (e.g., email notifications) and processes them independently of the API lifecycle.

##  Multi-Tenant Data Isolation Strategy
Strict data isolation is enforced at the **Service Layer** rather than the API gateway.
* **Authentication:** Users authenticate via JWT and pass an \`x-org-id\` header indicating their current active workspace.
* **Authorization Middleware:** The \`authenticate\` middleware queries the \`org_members\` join-table to verify the user actually belongs to the requested \`x-org-id\`. If not, a \`403 Forbidden\` is instantly returned.
* **Database Queries:** Every Prisma query in the service layer is explicitly scoped by \`org_id\` (e.g., \`where: { id: taskId, org_id: req.org_id }\`). This guarantees zero cross-tenant data leakage, even if a user guesses a valid UUID belonging to another organization.

##  Data Flow: Task Assignment & Background Jobs
1. **Client Request:** \`POST /tasks/:id/assign\` with \`assignee_id\`.
2. **Controller:** Passes the request context to the Task Service.
3. **Service Validation:** Validates the task belongs to the \`org_id\` and the assignee belongs to the \`org_id\`.
4. **Database Transaction:** Creates the \`TaskAssignment\` record in PostgreSQL.
5. **Job Enqueue:** Pushes an email payload to the \`email_notifications\` Redis queue. If Redis fails, the DB transaction is manually rolled back.
6. **Worker Processing:** The Worker picks up the job. If it fails, BullMQ applies an exponential backoff (1s → 2s → 4s) up to 3 retries.
7. **Dead Letter Queue (DLQ):** If all retries are exhausted, the job transitions to a \`failed\` state in Redis, acting as the DLQ, queryable via the \`GET /jobs/:id\` endpoint.