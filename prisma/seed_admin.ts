import { PrismaClient } from '@prisma/client';
import { config } from 'dotenv';
import { resolve } from 'path';

// Load environment variables from .env.local
config({ path: resolve(__dirname, '../.env.local') });

const prisma = new PrismaClient();

async function main() {
  const email = process.env.DEFAULT_ADMIN_EMAIL;
  
  if (!email) {
    console.log('⚠️  No DEFAULT_ADMIN_EMAIL set. Skipping admin seed.');
    return;
  }

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      role: 'admin',
      emailVerified: new Date(), // Ensure admin email is verified
    },
    create: {
      email,
      role: 'admin',
      name: 'Admin User',
      emailVerified: new Date(),
    },
  });

  console.log('✅ Admin user created/updated:', user.email, '- Role:', user.role);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error('❌ Error seeding admin:', e);
    process.exit(1);
  });
