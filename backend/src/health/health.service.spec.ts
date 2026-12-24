import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HealthService } from './health.service';
import { PrismaService } from '../database/prisma.service';

describe('HealthService', () => {
  let service: HealthService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: PrismaService,
          useValue: {
            isHealthy: vi.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<HealthService>(HealthService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('checkHealth', () => {
    it('should return healthy status when database is connected', async () => {
      vi.spyOn(prisma, 'isHealthy').mockResolvedValueOnce(true);

      const result = await service.checkHealth();

      expect(result.status).toBe('ok');
      expect(result.database).toBe('connected');
      expect(result.timestamp).toBeDefined();
    });

    it('should return error status when database is disconnected', async () => {
      vi.spyOn(prisma, 'isHealthy').mockResolvedValueOnce(false);

      const result = await service.checkHealth();

      expect(result.status).toBe('ok');
      expect(result.database).toBe('disconnected');
      expect(result.timestamp).toBeDefined();
    });

    it('should return valid ISO timestamp', async () => {
      vi.spyOn(prisma, 'isHealthy').mockResolvedValueOnce(true);

      const result = await service.checkHealth();
      const timestamp = new Date(result.timestamp);

      expect(timestamp).toBeInstanceOf(Date);
      expect(isNaN(timestamp.getTime())).toBe(false);
    });
  });
});

