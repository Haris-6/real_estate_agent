import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { PrismaService } from '../database/prisma.service';
import * as bcrypt from 'bcrypt';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('AuthService', () => {
  let service: AuthService;
  let prismaService: PrismaService;
  let mockPrismaClient: any;

  beforeEach(async () => {
    mockPrismaClient = {
      user: {
        findUnique: vi.fn(),
        upsert: vi.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: {
            getClient: vi.fn(() => mockPrismaClient),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  describe('login', () => {
    it('should return token on valid credentials', async () => {
      const hashedPassword = await bcrypt.hash('password', 10);
      const mockUser = {
        id: 'user-1',
        username: 'sales',
        password: hashedPassword,
        department: 'SALES',
      };

      mockPrismaClient.user.findUnique.mockResolvedValueOnce(mockUser);

      const result = await service.login('sales', 'password');

      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('user');
      expect(result.user.username).toBe('sales');
      expect(result.user.department).toBe('SALES');
    });

    it('should throw error on invalid password', async () => {
      const hashedPassword = await bcrypt.hash('password123', 10);
      const mockUser = {
        id: 'user-1',
        username: 'sales',
        password: hashedPassword,
        department: 'SALES',
      };

      mockPrismaClient.user.findUnique.mockResolvedValueOnce(mockUser);

      await expect(service.login('sales', 'wrongpassword')).rejects.toThrow(
        'Invalid credentials'
      );
    });

    it('should throw error on non-existent user', async () => {
      mockPrismaClient.user.findUnique.mockResolvedValueOnce(null);

      await expect(service.login('nonexistent', 'password')).rejects.toThrow(
        'Invalid credentials'
      );
    });
  });

  describe('validateToken', () => {
    it('should validate valid token', async () => {
      const jwt = await import('jsonwebtoken');
      const token = jwt.sign(
        { id: 'user-1', username: 'sales', department: 'SALES' },
        process.env.JWT_SECRET || 'your_jwt_secret_here'
      );

      const result = await service.validateToken(token);
      expect(result).toHaveProperty('id');
      expect(result.username).toBe('sales');
    });

    it('should throw error on invalid token', async () => {
      await expect(
        service.validateToken('invalid-token')
      ).rejects.toThrow('Invalid token');
    });
  });
});
