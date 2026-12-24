import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;
  let service: HealthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: {
            checkHealth: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    service = module.get<HealthService>(HealthService);
  });

  describe('getHealth', () => {
    it('should return health check response', async () => {
      const mockResponse = {
        status: 'ok' as const,
        database: 'connected' as const,
        timestamp: new Date().toISOString(),
      };

      vi.spyOn(service, 'checkHealth').mockResolvedValueOnce(mockResponse);

      const result = await controller.getHealth();

      expect(result).toEqual(mockResponse);
      expect(service.checkHealth).toHaveBeenCalled();
    });

    it('should handle service errors gracefully', async () => {
      const mockResponse = {
        status: 'error' as const,
        database: 'disconnected' as const,
        timestamp: new Date().toISOString(),
      };

      vi.spyOn(service, 'checkHealth').mockResolvedValueOnce(mockResponse);

      const result = await controller.getHealth();

      expect(result.status).toBe('error');
      expect(result.database).toBe('disconnected');
    });
  });
});

