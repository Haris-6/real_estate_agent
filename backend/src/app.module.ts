import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './database/prisma.module.js';
import { HealthModule } from './health/health.module.js';
import { InboxModule } from './inbox/inbox.module.js';
import { OpenAiModule } from './openai/openai.module.js';
import { AgentModule } from './agent/agent.module.js';
import { RecordModule } from './record/record.module.js';
import { VoiceModule } from './voice/voice.module.js';
import { ImageModule } from './image/image.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    PrismaModule,
    HealthModule,
    InboxModule,
    OpenAiModule,
    AgentModule,
    RecordModule,
    VoiceModule,
    ImageModule,
    AuthModule,
  ],
})
export class AppModule {}
