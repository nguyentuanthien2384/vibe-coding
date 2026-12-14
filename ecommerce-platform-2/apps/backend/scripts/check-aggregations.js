const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const where = { isActive: true, deletedAt: null };
  const aggregations = await prisma.product.aggregate({
    where,
    _min: { price: true, salePrice: true },
    _max: { price: true, salePrice: true },
  });
  console.log(JSON.stringify(aggregations, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
