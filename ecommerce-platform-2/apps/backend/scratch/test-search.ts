import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    const products = await prisma.product.findMany({
      where: {
        name: {
          search: 'Gà & Chanh'
        }
      },
      take: 5
    });
    console.log('Search successful:', products);
  } catch (error) {
    console.error('Search failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
