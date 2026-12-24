import { Injectable, Logger, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { ApproveRecordDto } from './dto/approve-record.dto.js';
import { RecordResponseDto } from './dto/record-response.dto.js';

@Injectable()
export class RecordService {
  private logger = new Logger('RecordService');

  constructor(private prismaService: PrismaService) {}

  async listRecords(approvalStatus?: string, limit: number = 20, offset: number = 0): Promise<{
    records: RecordResponseDto[];
    total: number;
  }> {
    try {
      const prisma = this.prismaService.getClient();

      // Cap limit at 100
      const cappedLimit = Math.min(Math.max(limit, 1), 100);
      const cappedOffset = Math.max(offset, 0);

      const where = approvalStatus ? { approvalStatus } : {};

      const [records, total] = await Promise.all([
        prisma.record.findMany({
          where,
          skip: cappedOffset,
          take: cappedLimit,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.record.count({ where }),
      ]);

      this.logger.log(`Listed ${records.length} records (total: ${total})`);

      return {
        records: records.map((r: any) => this.mapToResponseDto(r)),
        total,
      };
    } catch (error) {
      this.logger.error('Failed to list records', error);
      throw new BadRequestException(
        `Failed to list records: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async getRecord(recordId: string): Promise<RecordResponseDto> {
    try {
      const prisma = this.prismaService.getClient();

      const record = await prisma.record.findUnique({
        where: { id: recordId },
        include: {
          auditLogs: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
        },
      });

      if (!record) {
        throw new NotFoundException(`Record ${recordId} not found`);
      }

      this.logger.log(`Retrieved record: ${recordId}`);

      return this.mapToResponseDto(record);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      this.logger.error(`Failed to get record ${recordId}`, error);
      throw new BadRequestException(
        `Failed to get record: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async approveRecord(recordId: string, dto: ApproveRecordDto): Promise<RecordResponseDto> {
    try {
      const prisma = this.prismaService.getClient();

      // Check if record exists
      const record = await prisma.record.findUnique({
        where: { id: recordId },
      });

      if (!record) {
        throw new NotFoundException(`Record ${recordId} not found`);
      }

      if (record.approvalStatus !== 'PENDING') {
        throw new BadRequestException(
          `Cannot approve record with status ${record.approvalStatus}. Only PENDING records can be approved.`,
        );
      }

      // Update record
      const updatedRecord = await prisma.record.update({
        where: { id: recordId },
        data: {
          approvalStatus: 'APPROVED',
          approvedByUserId: dto.approvedByUserId,
          approvedAt: new Date(),
          approvalNotes: dto.approvalNotes,
          sentToDepartmentAt: new Date(),
        },
      });

      // Create audit log
      await this.createAuditLog(prisma, recordId, dto.approvedByUserId, 'APPROVE', {
        previousStatus: record.approvalStatus,
        newStatus: 'APPROVED',
        notes: dto.approvalNotes,
      });

      this.logger.log(`Record ${recordId} approved by ${dto.approvedByUserId}`);

      return this.mapToResponseDto(updatedRecord);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`Failed to approve record ${recordId}`, error);
      throw new BadRequestException(
        `Failed to approve record: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  async rejectRecord(recordId: string, dto: ApproveRecordDto): Promise<RecordResponseDto> {
    try {
      const prisma = this.prismaService.getClient();

      // Check if record exists
      const record = await prisma.record.findUnique({
        where: { id: recordId },
      });

      if (!record) {
        throw new NotFoundException(`Record ${recordId} not found`);
      }

      if (record.approvalStatus !== 'PENDING') {
        throw new BadRequestException(
          `Cannot reject record with status ${record.approvalStatus}. Only PENDING records can be rejected.`,
        );
      }

      // Update record
      const updatedRecord = await prisma.record.update({
        where: { id: recordId },
        data: {
          approvalStatus: 'REJECTED',
          approvedByUserId: dto.approvedByUserId,
          approvedAt: new Date(),
          approvalNotes: dto.approvalNotes,
        },
      });

      // Create audit log
      await this.createAuditLog(prisma, recordId, dto.approvedByUserId, 'REJECT', {
        previousStatus: record.approvalStatus,
        newStatus: 'REJECTED',
        notes: dto.approvalNotes,
      });

      this.logger.log(`Record ${recordId} rejected by ${dto.approvedByUserId}`);

      return this.mapToResponseDto(updatedRecord);
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error(`Failed to reject record ${recordId}`, error);
      throw new BadRequestException(
        `Failed to reject record: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  private async createAuditLog(
    prisma: any,
    recordId: string,
    userId: string,
    action: string,
    changes: Record<string, any>,
  ): Promise<void> {
    try {
      await prisma.auditLog.create({
        data: {
          recordId,
          userId,
          action,
          changes,
        },
      });

      this.logger.log(`Audit log created for record ${recordId}: ${action}`);
    } catch (error) {
      this.logger.warn(`Failed to create audit log for record ${recordId}`, error);
    }
  }

  private mapToResponseDto(record: any): RecordResponseDto {
    return {
      id: record.id,
      createdAt: record.createdAt,
      department: record.department,
      plotId: record.plotId,
      customerId: record.customerId,
      customerName: record.customerName,
      phone: record.phone,
      amount: record.amount ? parseFloat(record.amount.toString()) : undefined,
      actionType: record.actionType,
      confidenceScore: record.confidenceScore,
      needsClarification: record.needsClarification,
      clarificationQuestion: record.clarificationQuestion,
      approvalStatus: record.approvalStatus,
      approvedByUserId: record.approvedByUserId,
      approvedAt: record.approvedAt,
      approvalNotes: record.approvalNotes,
      sentToDepartmentAt: record.sentToDepartmentAt,
      rawExtractedData: record.rawExtractedData,
    };
  }
}
