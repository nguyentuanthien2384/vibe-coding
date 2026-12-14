const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({ take: 1, orderBy: { createdAt: 'asc' } });
  const user = users[0];
  console.log('User:', user.email);
  const isMatch1 = await bcrypt.compare('admin@123', user.password);
  const isMatch2 = await bcrypt.compare('Admin@123', user.password);
  const isMatch3 = await bcrypt.compare('password123', user.password);
  const isMatch4 = await bcrypt.compare('admin123', user.password);
  console.log('admin@123:', isMatch1);
  console.log('Admin@123:', isMatch2);
  console.log('password123:', isMatch3);
  console.log('admin123:', isMatch4);
}

main().finally(() => prisma.$disconnect());
