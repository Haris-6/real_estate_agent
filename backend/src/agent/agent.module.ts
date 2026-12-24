import { Module } from '@nestjs/common';
import { AgentService } from './agent.service.js';
import { OpenAiModule } from '../openai/openai.module.js';
import { PrismaModule } from '../database/prisma.module.js';

@Module({
  imports: [OpenAiModule, PrismaModule],
  providers: [AgentService],
  exports: [AgentService],
})
export class AgentModule {}
