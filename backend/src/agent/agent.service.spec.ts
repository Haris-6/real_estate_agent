import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { AgentService } from './agent.service.js';
import { OpenAiService } from '../openai/openai.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { ProcessMessageDto } from './dto/process-message.dto.js';
import { DepartmentEnum } from '../openai/dto/analyzed-message.dto.js';

describe('AgentService', () => {
  let service: AgentService;
  let openAiService: OpenAiService;
  let prismaService: PrismaService;
  let mockPrismaClient: any;

  beforeEach(() => {
    // Mock Prisma client
    mockPrismaClient = {
      plot: {
        findUnique: vi.fn(),
      },
      customer: {
        findUnique: vi.fn(),
      },
      payment: {
        findMany: vi.fn(),
      },
      record: {
        create: vi.fn(),
      },
    };

    // Mock PrismaService
    prismaService = {
      getClient: vi.fn().mockReturnValue(mockPrismaClient),
    } as any;

    // Mock OpenAiService
    openAiService = {
      analyzeMessage: vi.fn(),
    } as any;

    service = new AgentService(openAiService, prismaService);
    vi.clearAllMocks();
  });

  describe('processMessage', () => {
    it('should process a message and create a record', async () => {
      const dto: ProcessMessageDto = {
        message: 'Plot A-118 booked for 100000 by Ahmed',
        senderPhone: '0321-1111111',
        senderName: 'Ahmed',
      };

      const analyzedData = {
        department: DepartmentEnum.SALES,
        plotId: 'A-118',
        customerName: 'Ahmed',
        phone: '0321-1111111',
        amount: 100000,
        actionType: 'PLOT_BOOKING',
        confidenceScore: 0.95,
        needsClarification: false,
        rawExtractedData: { department: 'SALES', plotId: 'A-118' },
      };

      const recordData = {
        id: 'rec-123',
        department: DepartmentEnum.SALES,
        plotId: 'A-118',
        customerId: null,
        customerName: 'Ahmed',
        phone: '0321-1111111',
        amount: 100000,
        actionType: 'PLOT_BOOKING',
        confidenceScore: 0.95,
        needsClarification: false,
        clarificationQuestion: null,
        rawExtractedData: { plotInfo: null, customerInfo: null },
        approvalStatus: 'PENDING',
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockResolvedValue(null);
      mockPrismaClient.customer.findUnique.mockResolvedValue(null);
      mockPrismaClient.record.create.mockResolvedValue(recordData);

      const result = await service.processMessage(dto);

      expect(result.recordId).toBe('rec-123');
      expect(result.department).toBe(DepartmentEnum.SALES);
      expect(result.plotId).toBe('A-118');
      expect(result.confidenceScore).toBe(0.95);
      expect(result.toolsUsed).toEqual([]);
    });

    it('should use lookup_plot tool when plot is found', async () => {
      const dto: ProcessMessageDto = {
        message: 'Plot A-118',
      };

      const analyzedData = {
        department: DepartmentEnum.SALES,
        plotId: 'A-118',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: { plotId: 'A-118' },
      };

      const plotData = {
        id: 'plot-123',
        plotNumber: 'A-118',
        block: 'A',
        size: 10,
        price: 5000000,
        status: 'AVAILABLE',
        bookingDate: null,
        owner: null,
      };

      const recordData = {
        id: 'rec-456',
        department: DepartmentEnum.SALES,
        plotId: 'A-118',
        customerId: null,
        customerName: null,
        phone: null,
        amount: null,
        actionType: null,
        confidenceScore: 0.9,
        needsClarification: false,
        clarificationQuestion: null,
        rawExtractedData: { plotInfo: plotData },
        approvalStatus: 'PENDING',
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockResolvedValue(plotData);
      mockPrismaClient.customer.findUnique.mockResolvedValue(null);
      mockPrismaClient.record.create.mockResolvedValue(recordData);

      const result = await service.processMessage(dto);

      expect(result.toolsUsed).toContain('lookup_plot');
      expect(mockPrismaClient.plot.findUnique).toHaveBeenCalledWith({
        where: { plotNumber: 'A-118' },
        select: expect.any(Object),
      });
    });

    it('should use lookup_customer tool when phone is provided', async () => {
      const dto: ProcessMessageDto = {
        message: 'Ahmed',
        senderPhone: '0321-1111111',
      };

      const analyzedData = {
        department: DepartmentEnum.SALES,
        confidenceScore: 0.8,
        needsClarification: false,
        phone: '0321-1111111',
        rawExtractedData: { phone: '0321-1111111' },
      };

      const customerData = {
        id: 'cust-123',
        name: 'Ahmed',
        phone: '0321-1111111',
        email: 'ahmed@example.com',
        cnic: '12345-1234567-1',
        plots: [{ id: 'plot-123', plotNumber: 'A-118', status: 'BOOKED' }],
      };

      const recordData = {
        id: 'rec-789',
        department: DepartmentEnum.SALES,
        plotId: null,
        customerId: 'cust-123',
        customerName: 'Ahmed',
        phone: '0321-1111111',
        amount: null,
        actionType: null,
        confidenceScore: 0.8,
        needsClarification: false,
        clarificationQuestion: null,
        rawExtractedData: { customerInfo: customerData, paymentHistory: [] },
        approvalStatus: 'PENDING',
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockResolvedValue(null);
      mockPrismaClient.customer.findUnique.mockResolvedValue(customerData);
      mockPrismaClient.payment.findMany.mockResolvedValue([]);
      mockPrismaClient.record.create.mockResolvedValue(recordData);

      const result = await service.processMessage(dto);

      expect(result.toolsUsed).toContain('lookup_customer');
      expect(result.customerId).toBe('cust-123');
      expect(mockPrismaClient.customer.findUnique).toHaveBeenCalledWith({
        where: { phone: '0321-1111111' },
        select: expect.any(Object),
      });
    });

    it('should use lookup_payment_history tool when customer is found', async () => {
      const dto: ProcessMessageDto = {
        message: 'Payment status',
        senderPhone: '0321-1111111',
      };

      const analyzedData = {
        department: DepartmentEnum.FINANCE,
        confidenceScore: 0.85,
        needsClarification: false,
        phone: '0321-1111111',
        rawExtractedData: { phone: '0321-1111111' },
      };

      const customerData = {
        id: 'cust-123',
        name: 'Ahmed',
        phone: '0321-1111111',
        email: 'ahmed@example.com',
        cnic: '12345-1234567-1',
        plots: [],
      };

      const paymentHistory = [
        {
          id: 'pay-1',
          amount: 500000,
          paymentDate: new Date('2026-12-01'),
          status: 'PAID',
          paymentMethod: 'BANK',
          plot: { plotNumber: 'A-118' },
        },
        {
          id: 'pay-2',
          amount: 300000,
          paymentDate: new Date('2026-11-01'),
          status: 'PAID',
          paymentMethod: 'CASH',
          plot: { plotNumber: 'A-118' },
        },
      ];

      const recordData = {
        id: 'rec-101',
        department: DepartmentEnum.FINANCE,
        plotId: null,
        customerId: 'cust-123',
        customerName: 'Ahmed',
        phone: '0321-1111111',
        amount: null,
        actionType: null,
        confidenceScore: 0.85,
        needsClarification: false,
        clarificationQuestion: null,
        rawExtractedData: { customerInfo: customerData, paymentHistory },
        approvalStatus: 'PENDING',
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockResolvedValue(null);
      mockPrismaClient.customer.findUnique.mockResolvedValue(customerData);
      mockPrismaClient.payment.findMany.mockResolvedValue(paymentHistory);
      mockPrismaClient.record.create.mockResolvedValue(recordData);

      const result = await service.processMessage(dto);

      expect(result.toolsUsed).toContain('lookup_customer');
      expect(result.toolsUsed).toContain('lookup_payment_history');
      expect(mockPrismaClient.payment.findMany).toHaveBeenCalledWith({
        where: { customerId: 'cust-123' },
        take: 5,
        orderBy: { paymentDate: 'desc' },
        select: expect.any(Object),
      });
    });

    it('should handle FINANCE department routing', async () => {
      const dto: ProcessMessageDto = {
        message: 'Payment of 100000',
      };

      const analyzedData = {
        department: DepartmentEnum.FINANCE,
        amount: 100000,
        actionType: 'PAYMENT',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: { amount: 100000, actionType: 'PAYMENT' },
      };

      const recordData = {
        id: 'rec-202',
        department: DepartmentEnum.FINANCE,
        amount: 100000,
        actionType: 'PAYMENT',
        confidenceScore: 0.9,
        approvalStatus: 'PENDING',
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockResolvedValue(null);
      mockPrismaClient.customer.findUnique.mockResolvedValue(null);
      mockPrismaClient.record.create.mockResolvedValue(recordData);

      const result = await service.processMessage(dto);

      expect(result.department).toBe(DepartmentEnum.FINANCE);
      expect(result.amount).toBe(100000);
    });

    it('should handle RECOVERY department routing', async () => {
      const dto: ProcessMessageDto = {
        message: 'Outstanding payment',
      };

      const analyzedData = {
        department: DepartmentEnum.RECOVERY,
        actionType: 'OUTSTANDING_PAYMENT',
        confidenceScore: 0.85,
        needsClarification: false,
        rawExtractedData: { actionType: 'OUTSTANDING_PAYMENT' },
      };

      const recordData = {
        id: 'rec-303',
        department: DepartmentEnum.RECOVERY,
        actionType: 'OUTSTANDING_PAYMENT',
        confidenceScore: 0.85,
        approvalStatus: 'PENDING',
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockResolvedValue(null);
      mockPrismaClient.customer.findUnique.mockResolvedValue(null);
      mockPrismaClient.record.create.mockResolvedValue(recordData);

      const result = await service.processMessage(dto);

      expect(result.department).toBe(DepartmentEnum.RECOVERY);
    });

    it('should handle CUSTOMER_SERVICE department routing', async () => {
      const dto: ProcessMessageDto = {
        message: 'I have a complaint',
      };

      const analyzedData = {
        department: DepartmentEnum.CUSTOMER_SERVICE,
        actionType: 'COMPLAINT',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: { actionType: 'COMPLAINT' },
      };

      const recordData = {
        id: 'rec-404',
        department: DepartmentEnum.CUSTOMER_SERVICE,
        actionType: 'COMPLAINT',
        confidenceScore: 0.9,
        approvalStatus: 'PENDING',
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockResolvedValue(null);
      mockPrismaClient.customer.findUnique.mockResolvedValue(null);
      mockPrismaClient.record.create.mockResolvedValue(recordData);

      const result = await service.processMessage(dto);

      expect(result.department).toBe(DepartmentEnum.CUSTOMER_SERVICE);
    });

    it('should mark message as needing clarification', async () => {
      const dto: ProcessMessageDto = {
        message: 'Interested in a plot',
      };

      const analyzedData = {
        department: DepartmentEnum.SALES,
        confidenceScore: 0.5,
        needsClarification: true,
        clarificationQuestion: 'Which plot are you interested in?',
        rawExtractedData: { needsClarification: true },
      };

      const recordData = {
        id: 'rec-505',
        department: DepartmentEnum.SALES,
        confidenceScore: 0.5,
        needsClarification: true,
        clarificationQuestion: 'Which plot are you interested in?',
        approvalStatus: 'PENDING',
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockResolvedValue(null);
      mockPrismaClient.customer.findUnique.mockResolvedValue(null);
      mockPrismaClient.record.create.mockResolvedValue(recordData);

      const result = await service.processMessage(dto);

      expect(result.needsClarification).toBe(true);
      expect(result.clarificationQuestion).toBe('Which plot are you interested in?');
    });

    it('should throw BadRequestException on OpenAI service error', async () => {
      const dto: ProcessMessageDto = {
        message: 'Test message',
      };

      vi.mocked(openAiService.analyzeMessage).mockRejectedValue(
        new BadRequestException('OpenAI API error'),
      );

      await expect(service.processMessage(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException on record creation error', async () => {
      const dto: ProcessMessageDto = {
        message: 'Test message',
      };

      const analyzedData = {
        department: DepartmentEnum.SALES,
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: {},
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockResolvedValue(null);
      mockPrismaClient.customer.findUnique.mockResolvedValue(null);
      mockPrismaClient.record.create.mockRejectedValue(new Error('Database error'));

      await expect(service.processMessage(dto)).rejects.toThrow(BadRequestException);
    });

    it('should handle tool lookup failures gracefully', async () => {
      const dto: ProcessMessageDto = {
        message: 'Plot A-118',
      };

      const analyzedData = {
        department: DepartmentEnum.SALES,
        plotId: 'A-118',
        confidenceScore: 0.9,
        needsClarification: false,
        rawExtractedData: { plotId: 'A-118' },
      };

      const recordData = {
        id: 'rec-606',
        department: DepartmentEnum.SALES,
        plotId: 'A-118',
        confidenceScore: 0.9,
        needsClarification: false,
        approvalStatus: 'PENDING',
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockRejectedValue(new Error('Database connection error'));
      mockPrismaClient.record.create.mockResolvedValue(recordData);

      // Should not throw, should handle gracefully
      const result = await service.processMessage(dto);

      expect(result.recordId).toBe('rec-606');
      expect(result.toolsUsed).toEqual([]);
    });

    it('should use all three tools when all data is available', async () => {
      const dto: ProcessMessageDto = {
        message: 'Plot A-118 booking for Ahmed 100000',
        senderPhone: '0321-1111111',
      };

      const analyzedData = {
        department: DepartmentEnum.SALES,
        plotId: 'A-118',
        customerName: 'Ahmed',
        phone: '0321-1111111',
        amount: 100000,
        actionType: 'PLOT_BOOKING',
        confidenceScore: 0.95,
        needsClarification: false,
        rawExtractedData: {
          plotId: 'A-118',
          phone: '0321-1111111',
          amount: 100000,
        },
      };

      const plotData = {
        id: 'plot-123',
        plotNumber: 'A-118',
        status: 'AVAILABLE',
      };

      const customerData = {
        id: 'cust-123',
        name: 'Ahmed',
        phone: '0321-1111111',
        plots: [],
      };

      const paymentHistory = [
        { id: 'pay-1', amount: 500000, status: 'PAID' },
      ];

      const recordData = {
        id: 'rec-707',
        department: DepartmentEnum.SALES,
        plotId: 'A-118',
        customerId: 'cust-123',
        customerName: 'Ahmed',
        phone: '0321-1111111',
        amount: 100000,
        actionType: 'PLOT_BOOKING',
        confidenceScore: 0.95,
        approvalStatus: 'PENDING',
        rawExtractedData: {
          plotInfo: plotData,
          customerInfo: customerData,
          paymentHistory,
        },
      };

      vi.mocked(openAiService.analyzeMessage).mockResolvedValue(analyzedData as any);
      mockPrismaClient.plot.findUnique.mockResolvedValue(plotData);
      mockPrismaClient.customer.findUnique.mockResolvedValue(customerData);
      mockPrismaClient.payment.findMany.mockResolvedValue(paymentHistory);
      mockPrismaClient.record.create.mockResolvedValue(recordData);

      const result = await service.processMessage(dto);

      expect(result.toolsUsed).toContain('lookup_plot');
      expect(result.toolsUsed).toContain('lookup_customer');
      expect(result.toolsUsed).toContain('lookup_payment_history');
      expect(result.toolsUsed.length).toBe(3);
    });
  });
});
