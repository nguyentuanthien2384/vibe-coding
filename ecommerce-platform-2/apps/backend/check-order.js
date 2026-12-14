const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkOrder() {
  const order = await prisma.order.findUnique({
    where: { orderCode: 'TB-1776753966521-735' },
    select: { orderCode: true, orderStatus: true }
  });
  console.log(JSON.stringify(order));
  await prisma.$disconnect();
}

checkOrder();
