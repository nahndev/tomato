import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  const department =
    (await prisma.department.findFirst({ where: { name: 'Tomato' } })) ??
    (await prisma.department.create({ data: { name: 'Tomato' } }));

  const user = await prisma.user.upsert({
    where: { email: 'admin@tomato.com' },
    update: { departmentId: department.id },
    create: { email: 'admin@tomato.com', name: 'Admin', departmentId: department.id },
  });

  console.log(`Seeded ${user.email} in department ${department.name} (${department.id})`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
