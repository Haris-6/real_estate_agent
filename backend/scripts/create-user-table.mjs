import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

async function createUserTable() {
  const connectionString = process.env.DATABASE_URL || "postgresql://postgres.kwinvomjcsneozvcewfa:$Haris123456789$12@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres";

  const adapter = new PrismaPg({
    connectionString,
  });

  const prisma = new PrismaClient({
    adapter,
  });

  try {
    // Create User table with SQL
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "public"."User" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "username" VARCHAR(100) NOT NULL UNIQUE,
        "password" VARCHAR(255) NOT NULL,
        "department" TEXT NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS "User_username_idx" ON "public"."User"("username");
      CREATE INDEX IF NOT EXISTS "User_department_idx" ON "public"."User"("department");
    `);

    console.log('✅ User table created successfully');
  } catch (error) {
    console.error('Error creating table:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createUserTable();
