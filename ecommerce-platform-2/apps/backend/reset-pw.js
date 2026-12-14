const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany();
  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash('Admin@123', salt);
  for (const u of users) {
    if (u.role === 'ADMIN' || u.email === 'hoangan.web@gmail.com' || u.email === 'admin@unicode.vn') {
      await prisma.user.update({
        where: { id: u.id },
        data: { password: hashedPassword }
      });
      console.log(`Reset password for ${u.email} to Admin@123`);
    }
  }
}
main().finally(() => prisma.$disconnect());
