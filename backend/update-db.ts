import prisma from './src/db';

async function main() {
  const users = await prisma.user.findMany();
  console.log('Current users in DB:', users.map(u => ({ email: u.email, role: u.role, isActive: u.isActive })));

  // Force update admin to active
  const admin = await prisma.user.update({
    where: { email: 'admin@minierp.com' },
    data: { isActive: true }
  });
  console.log('Admin updated:', admin);
}

main().finally(() => prisma.$disconnect());
