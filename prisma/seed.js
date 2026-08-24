import 'dotenv/config';
import pkg from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcryptjs';

const { PrismaClient } = pkg;

// Initialize adapter and client for Prisma 7
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Clean up existing data in reverse order of foreign key dependencies
  await prisma.comment.deleteMany();
  await prisma.taskAssignment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.orgMember.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();
  console.log('🧹 Cleared old data.');

  // 2. Hash standard test password
  const salt = await bcrypt.genSalt(10);
  const defaultPassword = await bcrypt.hash('password123', salt);

  // 3. Create Organizations
  console.log('🏢 Creating organizations...');
  const acmeOrg = await prisma.organization.create({
    data: { name: 'Acme Corp' }
  });

  const globexOrg = await prisma.organization.create({
    data: { name: 'Globex Inc' }
  });

  // 4. Create Users (with hashed passwords)
  console.log('👤 Creating users...');
  const users = await Promise.all([
    prisma.user.create({ data: { email: 'alice@acme.com', name: 'Alice Admin', password: defaultPassword } }),
    prisma.user.create({ data: { email: 'bob@acme.com', name: 'Bob Member', password: defaultPassword } }),
    prisma.user.create({ data: { email: 'charlie@acme.com', name: 'Charlie Member', password: defaultPassword } }),
    prisma.user.create({ data: { email: 'diana@globex.com', name: 'Diana Admin', password: defaultPassword } }),
    prisma.user.create({ data: { email: 'evan@globex.com', name: 'Evan Member', password: defaultPassword } })
  ]);

  // 5. Create Org Memberships
  console.log('👥 Creating memberships...');
  await prisma.orgMember.createMany({
    data: [
      { user_id: users[0].id, org_id: acmeOrg.id, role: 'ORG_ADMIN' },
      { user_id: users[1].id, org_id: acmeOrg.id, role: 'MEMBER' },
      { user_id: users[2].id, org_id: acmeOrg.id, role: 'MEMBER' },
      { user_id: users[3].id, org_id: globexOrg.id, role: 'ORG_ADMIN' },
      { user_id: users[4].id, org_id: globexOrg.id, role: 'MEMBER' }
    ]
  });

  // 6. Create Projects
  console.log('📁 Creating projects...');
  const acmeProject1 = await prisma.project.create({
    data: { name: 'Website Redesign', description: 'Revamp marketing site', org_id: acmeOrg.id }
  });
  const acmeProject2 = await prisma.project.create({
    data: { name: 'Mobile App V2', description: 'React Native rebuild', org_id: acmeOrg.id }
  });
  const globexProject = await prisma.project.create({
    data: { name: 'Cloud Migration', description: 'Migrate to AWS', org_id: globexOrg.id }
  });

  // 7. Create Tasks
  console.log('✅ Creating tasks...');
  const tasksData = [
    { title: 'Wireframes', status: 'DONE', priority: 'HIGH', project_id: acmeProject1.id, org_id: acmeOrg.id },
    { title: 'Homepage CSS', status: 'IN_PROGRESS', priority: 'MEDIUM', project_id: acmeProject1.id, org_id: acmeOrg.id },
    { title: 'SEO Optimization', status: 'TODO', priority: 'MEDIUM', project_id: acmeProject1.id, org_id: acmeOrg.id },
    { title: 'Footer Update', status: 'TODO', priority: 'LOW', project_id: acmeProject1.id, org_id: acmeOrg.id },

    { title: 'Setup Expo', status: 'DONE', priority: 'HIGH', project_id: acmeProject2.id, org_id: acmeOrg.id },
    { title: 'Auth Flow', status: 'REVIEW', priority: 'URGENT', project_id: acmeProject2.id, org_id: acmeOrg.id },
    { title: 'Push Notifications', status: 'TODO', priority: 'HIGH', project_id: acmeProject2.id, org_id: acmeOrg.id },

    { title: 'VPC Setup', status: 'DONE', priority: 'URGENT', project_id: globexProject.id, org_id: globexOrg.id },
    { title: 'PostgreSQL RDS', status: 'IN_PROGRESS', priority: 'HIGH', project_id: globexProject.id, org_id: globexOrg.id },
    { title: 'Redis ElastiCache', status: 'TODO', priority: 'MEDIUM', project_id: globexProject.id, org_id: globexOrg.id },
    { title: 'IAM Roles', status: 'TODO', priority: 'HIGH', project_id: globexProject.id, org_id: globexOrg.id }
  ];

  const tasks = [];
  for (const t of tasksData) {
    tasks.push(await prisma.task.create({ data: t }));
  }

  // 8. Create Task Assignments
  console.log('📌 Assigning tasks...');
  await prisma.taskAssignment.createMany({
    data: [
      { task_id: tasks[0].id, user_id: users[0].id },
      { task_id: tasks[1].id, user_id: users[1].id },
      { task_id: tasks[4].id, user_id: users[2].id },
      { task_id: tasks[5].id, user_id: users[1].id },
      { task_id: tasks[5].id, user_id: users[2].id },
      { task_id: tasks[7].id, user_id: users[3].id },
      { task_id: tasks[8].id, user_id: users[4].id }
    ]
  });

  // 9. Create Comments (strictly isolated by org_id)
  console.log('💬 Creating comments...');
  await prisma.comment.createMany({
    data: [
      { task_id: tasks[0].id, user_id: users[0].id, org_id: acmeOrg.id, content: 'Wireframes approved by client.' },
      { task_id: tasks[1].id, user_id: users[1].id, org_id: acmeOrg.id, content: 'Working on mobile responsiveness now.' },
      { task_id: tasks[5].id, user_id: users[1].id, org_id: acmeOrg.id, content: 'PR submitted for JWT validation.' },
      { task_id: tasks[8].id, user_id: users[4].id, org_id: globexOrg.id, content: 'Database dump initiated.' }
    ]
  });

  console.log('🎉 Database seeded successfully.');
}

main()
  .catch((e) => {
    console.error('❌ Error during database seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });