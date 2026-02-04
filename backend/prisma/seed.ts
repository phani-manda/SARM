import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Admin User
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@sarm.com' },
    update: {},
    create: {
      email: 'admin@sarm.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create Regular User
  const userPassword = await bcrypt.hash('User@123', 12);
  const user = await prisma.user.upsert({
    where: { email: 'user@sarm.com' },
    update: {},
    create: {
      email: 'user@sarm.com',
      password: userPassword,
      role: 'USER',
    },
  });
  console.log('✅ Regular user created:', user.email);

  // Create sample tasks for the regular user
  const task1 = await prisma.task.create({
    data: {
      title: 'Complete project documentation',
      description: 'Write comprehensive documentation for the SARM project',
      status: 'IN_PROGRESS',
      userId: user.id,
    },
  });

  const task2 = await prisma.task.create({
    data: {
      title: 'Setup CI/CD pipeline',
      description: 'Configure GitHub Actions for automated deployment',
      status: 'PENDING',
      userId: user.id,
    },
  });

  console.log('✅ Sample tasks created');

  console.log('\n📋 Login Credentials:');
  console.log('─────────────────────────────────────');
  console.log('Admin:  admin@sarm.com / Admin@123');
  console.log('User:   user@sarm.com  / User@123');
  console.log('─────────────────────────────────────\n');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
