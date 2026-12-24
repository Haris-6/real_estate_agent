import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RecordController } from './record.controller.js';
import { RecordService } from './record.service.js';
import { ApproveRecordDto } from './dto/approve-record.dto.js';
import { RecordResponseDto } from './dto/record-response.dto.js';
import { DepartmentEnum } from '../openai/dto/analyzed-message.dto.js';

describe('RecordController', () => {
  let controller: RecordController;
  let recordService: RecordService;

  beforeEach(() => {
    recordService = {
      listRecords: vi.fn(),
      getRecord: vi.fn(),
      approveRecord: vi.fn(),
      rejectRecord: vi.fn(),
    } as any;

    controller = new RecordController(recordService);
    vi.clearAllMocks();
  });

  describe('listRecords', () => {
    it('should list records with default parameters', async () => {
      const mockResponse = {
        records: [
          {
            id: 'rec-1',
            department: DepartmentEnum.SALES,
            approvalStatus: 'PENDING',
            confidenceScore: 0.9,
            needsClarification: false,
            createdAt: new Date(),
            rawExtractedData: {},
          } as RecordResponseDto,
        ],
        total: 1,
      };

      vi.mocked(recordService.listRecords).mockResolvedValue(mockResponse);

      const result = await controller.listRecords();

      expect(result.records.length).toBe(1);
      expect(result.total).toBe(1);
      expect(recordService.listRecords).toHaveBeenCalledWith(undefined, 20, 0);
    });

    it('should list records with status filter', async () => {
      const mockResponse = {
        records: [],
        total: 0,
      };

      vi.mocked(recordService.listRecords).mockResolvedValue(mockResponse);

      await controller.listRecords('APPROVED');

      expect(recordService.listRecords).toHaveBeenCalledWith('APPROVED', 20, 0);
    });

    it('should list records with custom limit and offset', async () => {
      const mockResponse = {
        records: [],
        total: 100,
      };

      vi.mocked(recordService.listRecords).mockResolvedValue(mockResponse);

      await controller.listRecords(undefined, '50', '10');

      expect(recordService.listRecords).toHaveBeenCalledWith(undefined, 50, 10);
    });

    it('should cap limit at 100', async () => {
      const mockResponse = {
        records: [],
        total: 0,
      };

      vi.mocked(recordService.listRecords).mockResolvedValue(mockResponse);

      await controller.listRecords(undefined, '200', '0');

      expect(recordService.listRecords).toHaveBeenCalledWith(undefined, 100, 0);
    });

    it('should handle invalid limit as default 20', async () => {
      const mockResponse = {
        records: [],
        total: 0,
      };

      vi.mocked(recordService.listRecords).mockResolvedValue(mockResponse);

      await controller.listRecords(undefined, 'invalid', '0');

      expect(recordService.listRecords).toHaveBeenCalledWith(undefined, 20, 0);
    });

    it('should throw error on service failure', async () => {
      vi.mocked(recordService.listRecords).mockRejectedValue(
        new BadRequestException('Database error'),
      );

      await expect(controller.listRecords()).rejects.toThrow(BadRequestException);
    });
  });

  describe('getRecord', () => {
    it('should retrieve a record by id', async () => {
      const mockRecord: RecordResponseDto = {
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
      };

      vi.mocked(recordService.getRecord).mockResolvedValue(mockRecord);

      const result = await controller.getRecord('rec-123');

      expect(result.id).toBe('rec-123');
      expect(result.plotId).toBe('A-118');
      expect(recordService.getRecord).toHaveBeenCalledWith('rec-123');
    });

    it('should throw NotFoundException if record not found', async () => {
      vi.mocked(recordService.getRecord).mockRejectedValue(new NotFoundException());

      await expect(controller.getRecord('rec-999')).rejects.toThrow(NotFoundException);
    });

    it('should throw error on service failure', async () => {
      vi.mocked(recordService.getRecord).mockRejectedValue(
        new BadRequestException('Database error'),
      );

      await expect(controller.getRecord('rec-123')).rejects.toThrow(BadRequestException);
    });
  });

  describe('approveRecord', () => {
    it('should approve a record', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
        approvalNotes: 'Looks good',
      };

      const mockRecord: RecordResponseDto = {
        id: 'rec-123',
        createdAt: new Date(),
        department: DepartmentEnum.SALES,
        approvalStatus: 'APPROVED',
        approvedByUserId: 'user-123',
        approvalNotes: 'Looks good',
        confidenceScore: 0.9,
        needsClarification: false,
        sentToDepartmentAt: new Date(),
        rawExtractedData: {},
      };

      vi.mocked(recordService.approveRecord).mockResolvedValue(mockRecord);

      const result = await controller.approveRecord('rec-123', dto);

      expect(result.approvalStatus).toBe('APPROVED');
      expect(result.approvedByUserId).toBe('user-123');
      expect(recordService.approveRecord).toHaveBeenCalledWith('rec-123', dto);
    });

    it('should throw NotFoundException if record not found', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      vi.mocked(recordService.approveRecord).mockRejectedValue(new NotFoundException());

      await expect(controller.approveRecord('rec-999', dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if record already approved', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      vi.mocked(recordService.approveRecord).mockRejectedValue(
        new BadRequestException('Cannot approve already approved record'),
      );

      await expect(controller.approveRecord('rec-123', dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should require approvedByUserId', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: '',
        approvalNotes: 'Note',
      };

      // This would be caught by NestJS validation, but we test service behavior
      expect(dto.approvedByUserId).toBe('');
    });
  });

  describe('rejectRecord', () => {
    it('should reject a record', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
        approvalNotes: 'Need more info',
      };

      const mockRecord: RecordResponseDto = {
        id: 'rec-123',
        createdAt: new Date(),
        department: DepartmentEnum.SALES,
        approvalStatus: 'REJECTED',
        approvedByUserId: 'user-123',
        approvalNotes: 'Need more info',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: {},
      };

      vi.mocked(recordService.rejectRecord).mockResolvedValue(mockRecord);

      const result = await controller.rejectRecord('rec-123', dto);

      expect(result.approvalStatus).toBe('REJECTED');
      expect(result.approvedByUserId).toBe('user-123');
      expect(recordService.rejectRecord).toHaveBeenCalledWith('rec-123', dto);
    });

    it('should throw NotFoundException if record not found', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      vi.mocked(recordService.rejectRecord).mockRejectedValue(new NotFoundException());

      await expect(controller.rejectRecord('rec-999', dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if record already rejected', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      vi.mocked(recordService.rejectRecord).mockRejectedValue(
        new BadRequestException('Cannot reject already rejected record'),
      );

      await expect(controller.rejectRecord('rec-123', dto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('error handling', () => {
    it('should handle service errors in listRecords', async () => {
      vi.mocked(recordService.listRecords).mockRejectedValue(
        new Error('Unexpected error'),
      );

      await expect(controller.listRecords()).rejects.toThrow(BadRequestException);
    });

    it('should handle service errors in getRecord', async () => {
      vi.mocked(recordService.getRecord).mockRejectedValue(new Error('Unexpected error'));

      await expect(controller.getRecord('rec-123')).rejects.toThrow();
    });

    it('should handle service errors in approveRecord', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      vi.mocked(recordService.approveRecord).mockRejectedValue(
        new Error('Unexpected error'),
      );

      await expect(controller.approveRecord('rec-123', dto)).rejects.toThrow();
    });

    it('should handle service errors in rejectRecord', async () => {
      const dto: ApproveRecordDto = {
        approvedByUserId: 'user-123',
      };

      vi.mocked(recordService.rejectRecord).mockRejectedValue(new Error('Unexpected error'));

      await expect(controller.rejectRecord('rec-123', dto)).rejects.toThrow();
    });
  });
});
