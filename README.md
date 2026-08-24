# TaskFlow Backend

TaskFlow is a lightweight, strictly multi-tenant project management API. It allows users to belong to organizations, manage projects, assign tasks, and receive asynchronous email notifications. 

## Tech Stack
* Framework: Node.js with Express
* Database: PostgreSQL (managed via Prisma ORM)
* Queue / Workers: Redis + BullMQ
* Containerization: Docker Compose
* Testing: Jest + Supertest

## Local Setup Instructions

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd taskflow-backend

2. Set up Environment Variables:
    NODE_ENV=development
    PORT=3000
    DATABASE_URL=postgresql://postgres:postgres@db:5432/taskflow?schema=public
    REDIS_URL=redis://redis:6379
    JWT_SECRET=your_super_secret_jwt_key

3. Start the Infrastructure (Docker):
    docker compose up --build -d

4. Run Database Migrations & Seed Data:
    npx prisma migrate dev
    node prisma/seed.js

5. Access the API Documentation:
    Swagger UI: Navigate to http://localhost:3000/api-docs

    Postman: Import the TaskFlow_Postman_Collection.json located in the root directory.


6. Testing
    npm test -- --coverage
