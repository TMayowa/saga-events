import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/password';
import { config } from 'dotenv';
import { resolve } from 'path';
import * as readline from 'readline';

// Load environment variables from .env.local
config({ path: resolve(__dirname, '../.env.local') });

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askPassword(): Promise<string> {
  return new Promise((resolve) => {
    rl.question('Enter password for admin@saga.local: ', (password) => {
      resolve(password);
    });
  });
}

async function main() {
  const adminEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@saga.local';
  
  console.log(`\n🔐 Setting password for: ${adminEmail}\n`);

  // For automation, use a default password
  // In interactive mode, you would ask for password
  const password = 'admin123'; // Default password for testing
  
  if (password.length < 8) {
    console.error('❌ Password must be at least 8 characters');
    process.exit(1);
  }

  // Check if admin exists
  const admin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (!admin) {
    console.error(`❌ Admin user with email ${adminEmail} not found`);
    console.log('   Run: npm run seed:admin first');
    process.exit(1);
  }

  // Hash password
  console.log('🔄 Hashing password...');
  const passwordHash = await hashPassword(password);

  // Update admin user
  await prisma.user.update({
    where: { email: adminEmail },
    data: { passwordHash },
  });

  console.log('✅ Password set successfully!');
  console.log('\n📋 Admin credentials:');
  console.log(`   Email: ${adminEmail}`);
  console.log(`   Password: ${password}`);
  console.log(`   Role: admin`);
  console.log('\n🌐 You can now sign in at: http://localhost:3000/sign-in\n');
}

main()
  .then(() => {
    rl.close();
    process.exit(0);
  })
  .catch((e) => {
    console.error('❌ Error setting password:', e);
    rl.close();
    process.exit(1);
  });
