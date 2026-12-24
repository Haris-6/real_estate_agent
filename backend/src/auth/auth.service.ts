import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import * as bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  private logger = new Logger('AuthService');

  constructor(private prisma: PrismaService) {}

  async login(username: string, password: string) {
    const prismaClient = this.prisma.getClient();
    this.logger.debug(`Login attempt for username: ${username}`);

    const user = await prismaClient.user.findUnique({
      where: { username },
    });

    this.logger.debug(`User found: ${user ? 'yes' : 'no'}`);

    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    this.logger.debug(`Password valid: ${isPasswordValid}`);

    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, department: user.department },
      process.env.JWT_SECRET || 'your_jwt_secret_here',
      { expiresIn: '24h' }
    );

    return { token, user: { id: user.id, username: user.username, department: user.department } };
  }

  async validateToken(token: string) {
    try {
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || 'your_jwt_secret_here'
      );
      return decoded;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  async seedUsers() {
    const prismaClient = this.prisma.getClient();
    const departments = [
      { username: 'sales', department: 'SALES' },
      { username: 'finance', department: 'FINANCE' },
      { username: 'recovery', department: 'RECOVERY' },
      { username: 'service', department: 'CUSTOMER_SERVICE' },
      { username: 'marketing', department: 'MARKETING' },
      { username: 'filetransfer', department: 'FILE_TRANSFER' },
    ];

    for (const dept of departments) {
      const hashedPassword = await bcrypt.hash('password', 10);
      this.logger.debug(`Creating user: ${dept.username} with hashed password`);

      await prismaClient.user.upsert({
        where: { username: dept.username },
        update: {},
        create: {
          username: dept.username,
          password: hashedPassword,
          department: dept.department as any,
        },
      });
    }

    this.logger.log('All test users seeded successfully');
  }
}
