import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';

let prismaInstance: any = null;

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private logger = new Logger('PrismaService');
  private prisma: any;

  async onModuleInit() {
    try {
      if (!prismaInstance) {
        const { PrismaClient } = await import('@prisma/client') as any;
        const { PrismaPg } = await import('@prisma/adapter-pg') as any;

        const connectionString = process.env.DATABASE_URL;
        if (!connectionString) {
          throw new Error('DATABASE_URL environment variable is not set');
        }

        const adapter = new PrismaPg({
          connectionString,
        });

        prismaInstance = new PrismaClient({
          adapter,
          log: ['warn', 'error'],
        });
      }
      this.prisma = prismaInstance;
      await this.prisma.$connect();
      this.logger.log('✅ Connected to PostgreSQL via Supabase');
    } catch (error) {
      this.logger.error('❌ Failed to connect to database', error);
      throw error;
    }
  }

  async onModuleDestroy() {
    if (this.prisma) {
      await this.prisma.$disconnect();
      this.logger.log('✅ Database connection closed');
    }
  }

  async isHealthy(): Promise<boolean> {
    try {
      if (!this.prisma) {
        return false;
      }
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      this.logger.error('Health check failed', error);
      return false;
    }
  }

  getClient(): any {
    return this.prisma;
  }
}
