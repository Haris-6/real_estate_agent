import { Controller, Get, Post, Param, Body, Query, Logger, BadRequestException } from '@nestjs/common';
import { RecordService } from './record.service.js';
import { ApproveRecordDto } from './dto/approve-record.dto.js';
import { RecordResponseDto } from './dto/record-response.dto.js';

@Controller('api/records')
export class RecordController {
  private logger = new Logger('RecordController');

  constructor(private recordService: RecordService) {}

  @Get()
  async listRecords(
    @Query('status') status?: string,
    @Query('limit') limit: string = '20',
    @Query('offset') offset: string = '0',
  ): Promise<{ records: RecordResponseDto[]; total: number }> {
    try {
      const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
      const offsetNum = Math.max(parseInt(offset, 10) || 0, 0);

      return await this.recordService.listRecords(status, limitNum, offsetNum);
    } catch (error) {
      this.logger.error('Failed to list records', error);
      throw new BadRequestException(
        `Failed to list records: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  @Get(':id')
  async getRecord(@Param('id') recordId: string): Promise<RecordResponseDto> {
    try {
      return await this.recordService.getRecord(recordId);
    } catch (error) {
      this.logger.error(`Failed to get record ${recordId}`, error);
      throw error;
    }
  }

  @Post(':id/approve')
  async approveRecord(
    @Param('id') recordId: string,
    @Body() dto: ApproveRecordDto,
  ): Promise<RecordResponseDto> {
    try {
      this.logger.log(`Approving record ${recordId}`);
      return await this.recordService.approveRecord(recordId, dto);
    } catch (error) {
      this.logger.error(`Failed to approve record ${recordId}`, error);
      throw error;
    }
  }

  @Post(':id/reject')
  async rejectRecord(
    @Param('id') recordId: string,
    @Body() dto: ApproveRecordDto,
  ): Promise<RecordResponseDto> {
    try {
      this.logger.log(`Rejecting record ${recordId}`);
      return await this.recordService.rejectRecord(recordId, dto);
    } catch (error) {
      this.logger.error(`Failed to reject record ${recordId}`, error);
      throw error;
    }
  }
}
