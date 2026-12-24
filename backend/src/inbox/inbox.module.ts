import { Module } from '@nestjs/common';
import { InboxController } from './inbox.controller.js';
import { InboxService } from './inbox.service.js';
import { PrismaModule } from '../database/prisma.module.js';
import { AgentModule } from '../agent/agent.module.js';
import { VoiceModule } from '../voice/voice.module.js';
import { ImageModule } from '../image/image.module.js';

@Module({
  imports: [PrismaModule, AgentModule, VoiceModule, ImageModule],
  controllers: [InboxController],
  providers: [InboxService],
})
export class InboxModule {}
