import { Controller, Get } from '@nestjs/common';
import { HealthService, HealthCheckResponse } from './health.service.js';

@Controller('health')
export class HealthController {
  constructor(private healthService: HealthService) {}

  @Get()
  async getHealth(): Promise<HealthCheckResponse> {
    return this.healthService.checkHealth();
  }
}
