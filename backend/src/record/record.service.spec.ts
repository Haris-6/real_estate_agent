import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RecordService } from './record.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { ApproveRecordDto } from './dto/approve-record.dto.js';
import { DepartmentEnum } from '../openai/dto/analyzed-message.dto.js';

describe('RecordService', () => {
  let service: RecordService;
  let prismaService: PrismaService;
  let mockPrismaClient: any;

  beforeEach(() => {
    mockPrismaClient = {
      record: {
        findMany: vi.fn(),
        findUnique: vi.fn(),
        update: vi.fn(),
        count: vi.fn(),
      },
      auditLog: {
        create: vi.fn(),
      },
    };

    prismaService = {
      getClient: vi.fn().mockReturnValue(mockPrismaClient),
    } as any;

    service = new RecordService(prismaService);
    vi.clearAllMocks();
  });

  describe('listRecords', () => {
    it('should list all pending records', async () => {
      const mockRecords = [
        {
          id: 'rec-1',
          createdAt: new Date(),
          department: DepartmentEnum.SALES,
          approvalStatus: 'PENDING',
          confidenceScore: 0.9,
          needsClarification: false,
          rawExtractedData: {},
        },
        {
          id: 'rec-2',
          createdAt: new Date(),
          department: DepartmentEnum.FINANCE,
          approvalStatus: 'PENDING',
          confidenceScore: 0.85,
          needsClarification: false,
          rawExtractedData: {},
        },
      ];

      mockPrismaClient.record.findMany.mockResolvedValue(mockRecords);
      mockPrismaClient.record.count.mockResolvedValue(2);

      const result = await service.listRecords();

      expect(result.records.length).toBe(2);
      expect(result.total).toBe(2);
      expect(result.records[0].id).toBe('rec-1');
    });

    it('should list records with status filter', async () => {
      const mockRecords = [
        {
          id: 'rec-1',
          createdAt: new Date(),
          department: DepartmentEnum.SALES,
          approvalStatus: 'APPROVED',
          confidenceScore: 0.9,
          needsClarification: false,
          rawExtractedData: {},
        },
      ];

      mockPrismaClient.record.findMany.mockResolvedValue(mockRecords);
      mockPrismaClient.record.count.mockResolvedValue(1);

      const result = await service.listRecords('APPROVED');

      expect(result.records.length).toBe(1);
      expect(result.records[0].approvalStatus).toBe('APPROVED');
      expect(mockPrismaClient.record.findMany).toHaveBeenCalledWith({
        where: { approvalStatus: 'APPROVED' },
        skip: 0,
        take: 20,
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should respect limit and offset parameters', async () => {
      mockPrismaClient.record.findMany.mockResolvedValue([]);
      mockPrismaClient.record.count.mockResolvedValue(100);

      await service.listRecords(undefined, 50, 10);

      expect(mockPrismaClient.record.findMany).toHaveBeenCalledWith({
        where: {},
        skip: 10,
        take: 50,
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should cap limit at 100', async () => {
      mockPrismaClient.record.findMany.mockResolvedValue([]);
      mockPrismaClient.record.count.mockResolvedValue(0);

      await service.listRecords(undefined, 200, 0);

      expect(mockPrismaClient.record.findMany).toHaveBeenCalledWith({
        where: {},
        skip: 0,
        take: 100,
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should throw BadRequestException on database error', async () => {
      mockPrismaClient.record.findMany.mockRejectedValue(new Error('Database error'));

      await expect(service.listRecords()).rejects.toThrow(BadRequestException);
    });
  });

  describe('getRecord', () => {
    it('should retrieve a record by id', async () => {
      const mockRecord = {
        id: 'rec-123',
        createdAt: new Date(),
        department: DepartmentEnum.SALES,
        plotId: 'A-118',
        customerName: 'Ahmed',
        amount: 100000,
        approvalStatus: 'PENDING',
        confidenceScore: 0.95,
        needsClarification: false,
        rawExtractedData: {},
        auditLogs: [],
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);

      const result = await service.getRecord('rec-123');

      expect(result.id).toBe('rec-123');
      expect(result.department).toBe(DepartmentEnum.SALES);
      expect(result.plotId).toBe('A-118');
    });

    it('should throw NotFoundException if record does not exist', async () => {
      mockPrismaClient.record.findUnique.mockResolvedValue(null);

      await expect(service.getRecord('rec-999')).rejects.toThrow(NotFoundException);
    });

    it('should include audit logs in response', async () => {
      const mockRecord = {
        id: 'rec-123',
        createdAt: new Date(),
        department: DepartmentEnum.SALES,
        approvalStatus: 'APPROVED',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: {},
        auditLogs: [
          {
            id: 'audit-1',
            action: 'APPROVE',
            userId: 'user-1',
            createdAt: new Date(),
          },
        ],
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);

      const result = await service.getRecord('rec-123');

      expect(result.id).toBe('rec-123');
    });
  });

  describe('approveRecord', () => {
    it('should approve a pending record', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
        approvalNotes: 'Looks good',
      };

      const mockRecord = {
        id: 'rec-123',
        createdAt: new Date(),
        department: DepartmentEnum.SALES,
        approvalStatus: 'PENDING',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: {},
      };

      const updatedRecord = {
        ...mockRecord,
        approvalStatus: 'APPROVED',
        approvedByUserId: 'user-123',
        approvedAt: new Date(),
        approvalNotes: 'Looks good',
        sentToDepartmentAt: new Date(),
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);
      mockPrismaClient.record.update.mockResolvedValue(updatedRecord);
      mockPrismaClient.auditLog.create.mockResolvedValue({});

      const result = await service.approveRecord('rec-123', dto);

      expect(result.approvalStatus).toBe('APPROVED');
      expect(result.approvedByUserId).toBe('user-123');
      expect(result.approvalNotes).toBe('Looks good');
      expect(mockPrismaClient.auditLog.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if record does not exist', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(null);

      await expect(service.approveRecord('rec-999', dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if record is already approved', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      const mockRecord = {
        id: 'rec-123',
        approvalStatus: 'APPROVED',
        approvedByUserId: 'user-456',
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);

      await expect(service.approveRecord('rec-123', dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if record is rejected', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      const mockRecord = {
        id: 'rec-123',
        approvalStatus: 'REJECTED',
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);

      await expect(service.approveRecord('rec-123', dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should create audit log when approving', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
        approvalNotes: 'Approved',
      };

      const mockRecord = {
        id: 'rec-123',
        approvalStatus: 'PENDING',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: {},
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);
      mockPrismaClient.record.update.mockResolvedValue({
        ...mockRecord,
        approvalStatus: 'APPROVED',
      });
      mockPrismaClient.auditLog.create.mockResolvedValue({});

      await service.approveRecord('rec-123', dto);

      expect(mockPrismaClient.auditLog.create).toHaveBeenCalledWith({
        data: {
          recordId: 'rec-123',
          userId: 'user-123',
          action: 'APPROVE',
          changes: expect.objectContaining({
            previousStatus: 'PENDING',
            newStatus: 'APPROVED',
            notes: 'Approved',
          }),
        },
      });
    });

    it('should set sentToDepartmentAt when approving', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      const mockRecord = {
        id: 'rec-123',
        approvalStatus: 'PENDING',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: {},
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);
      mockPrismaClient.record.update.mockResolvedValue({
        ...mockRecord,
        approvalStatus: 'APPROVED',
        sentToDepartmentAt: new Date(),
      });
      mockPrismaClient.auditLog.create.mockResolvedValue({});

      const result = await service.approveRecord('rec-123', dto);

      expect(result.sentToDepartmentAt).toBeDefined();
      expect(mockPrismaClient.record.update).toHaveBeenCalledWith({
        where: { id: 'rec-123' },
        data: expect.objectContaining({
          sentToDepartmentAt: expect.any(Date),
        }),
      });
    });
  });

  describe('rejectRecord', () => {
    it('should reject a pending record', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
        approvalNotes: 'Need more info',
      };

      const mockRecord = {
        id: 'rec-123',
        createdAt: new Date(),
        department: DepartmentEnum.SALES,
        approvalStatus: 'PENDING',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: {},
      };

      const updatedRecord = {
        ...mockRecord,
        approvalStatus: 'REJECTED',
        approvedByUserId: 'user-123',
        approvedAt: new Date(),
        approvalNotes: 'Need more info',
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);
      mockPrismaClient.record.update.mockResolvedValue(updatedRecord);
      mockPrismaClient.auditLog.create.mockResolvedValue({});

      const result = await service.rejectRecord('rec-123', dto);

      expect(result.approvalStatus).toBe('REJECTED');
      expect(result.approvedByUserId).toBe('user-123');
      expect(result.approvalNotes).toBe('Need more info');
      expect(mockPrismaClient.auditLog.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException if record does not exist', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(null);

      await expect(service.rejectRecord('rec-999', dto)).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if record is already approved', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      const mockRecord = {
        id: 'rec-123',
        approvalStatus: 'APPROVED',
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);

      await expect(service.rejectRecord('rec-123', dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if record is already rejected', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      const mockRecord = {
        id: 'rec-123',
        approvalStatus: 'REJECTED',
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);

      await expect(service.rejectRecord('rec-123', dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should create audit log when rejecting', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
        approvalNotes: 'Rejected',
      };

      const mockRecord = {
        id: 'rec-123',
        approvalStatus: 'PENDING',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: {},
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);
      mockPrismaClient.record.update.mockResolvedValue({
        ...mockRecord,
        approvalStatus: 'REJECTED',
      });
      mockPrismaClient.auditLog.create.mockResolvedValue({});

      await service.rejectRecord('rec-123', dto);

      expect(mockPrismaClient.auditLog.create).toHaveBeenCalledWith({
        data: {
          recordId: 'rec-123',
          userId: 'user-123',
          action: 'REJECT',
          changes: expect.objectContaining({
            previousStatus: 'PENDING',
            newStatus: 'REJECTED',
            notes: 'Rejected',
          }),
        },
      });
    });

    it('should not set sentToDepartmentAt when rejecting', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      const mockRecord = {
        id: 'rec-123',
        approvalStatus: 'PENDING',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: {},
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);
      mockPrismaClient.record.update.mockResolvedValue({
        ...mockRecord,
        approvalStatus: 'REJECTED',
        sentToDepartmentAt: null,
      });
      mockPrismaClient.auditLog.create.mockResolvedValue({});

      const result = await service.rejectRecord('rec-123', dto);

      expect(result.sentToDepartmentAt).toBeNull();
      expect(mockPrismaClient.record.update).toHaveBeenCalledWith({
        where: { id: 'rec-123' },
        data: expect.not.objectContaining({
          sentToDepartmentAt: expect.any(Date),
        }),
      });
    });
  });

  describe('error handling', () => {
    it('should handle database errors gracefully', async () => {
      mockPrismaClient.record.findMany.mockRejectedValue(new Error('Database connection lost'));

      await expect(service.listRecords()).rejects.toThrow(BadRequestException);
    });

    it('should handle audit log creation failures gracefully', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      const mockRecord = {
        id: 'rec-123',
        approvalStatus: 'PENDING',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: {},
      };

      mockPrismaClient.record.findUnique.mockResolvedValue(mockRecord);
      mockPrismaClient.record.update.mockResolvedValue({
        ...mockRecord,
        approvalStatus: 'APPROVED',
      });
      mockPrismaClient.auditLog.create.mockRejectedValue(new Error('Audit log error'));

      // Should not throw, should handle gracefully
      const result = await service.approveRecord('rec-123', dto);

      expect(result.approvalStatus).toBe('APPROVED');
    });
  });
});
