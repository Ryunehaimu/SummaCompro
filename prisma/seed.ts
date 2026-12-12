import { PrismaClient, Role } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // 1. Seed CMS Data
  const dataFilePath = path.join(process.cwd(), 'src', 'data', 'cms.json');
  try {
    const fileContent = await fs.readFile(dataFilePath, 'utf8');
    const data = JSON.parse(fileContent);

    console.log('Seeding database from cms.json...');

    for (const [key, value] of Object.entries(data)) {
      await prisma.cmsContent.upsert({
        where: { key },
        update: { data: value as any },
        create: { key, data: value as any },
      });
      console.log(`Upserted key: ${key}`);
    }
  } catch (e) {
    console.log('No cms.json found or failed to parse. Skipping CMS data seed.');
  }

  // 2. Seed Admin User
  console.log('Seeding admin user...');
  const adminEmail = 'admin@summafund.co.id';
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('SecurePassword123!', 10);
    await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        role: Role.ADMIN,
      },
    });
    console.log(`Created default admin user: ${adminEmail}`);
  } else {
    console.log(`Admin user ${adminEmail} already exists.`);
  }

  console.log('Database seeding completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
