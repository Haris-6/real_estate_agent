import { Module } from '@nestjs/common';
import { RecordService } from './record.service.js';
import { RecordController } from './record.controller.js';
import { PrismaModule } from '../database/prisma.module.js';

@Module({
  imports: [PrismaModule],
  providers: [RecordService],
  controllers: [RecordController],
  exports: [RecordService],
})
export class RecordModule {}
