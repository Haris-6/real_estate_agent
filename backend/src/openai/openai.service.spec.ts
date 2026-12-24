import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { OpenAiService } from './openai.service.js';
import { AnalyzeMessageDto } from './dto/analyze-message.dto.js';
import { DepartmentEnum } from './dto/analyzed-message.dto.js';

describe('OpenAiService', () => {
  let service: OpenAiService;

  beforeEach(() => {
    process.env.OPENAI_API_KEY = 'test-api-key-123';
    service = new OpenAiService();
    vi.clearAllMocks();
  });

  describe('constructor', () => {
    it('should throw error if OPENAI_API_KEY is not set', () => {
      delete process.env.OPENAI_API_KEY;
      expect(() => {
        new OpenAiService();
      }).toThrow('OPENAI_API_KEY environment variable is not set');
    });

    it('should initialize with OPENAI_API_KEY', () => {
      process.env.OPENAI_API_KEY = 'valid-key';
      expect(() => {
        new OpenAiService();
      }).not.toThrow();
    });
  });

  describe('analyzeMessage', () => {
    it('should successfully analyze a valid message', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  department: 'SALES',
                  plotId: 'A-118',
                  customerName: 'Ahmed',
                  phone: '0321-1111111',
                  amount: 100000,
                  actionType: 'PLOT_BOOKING',
                  confidenceScore: 0.95,
                  needsClarification: false,
                }),
              },
            },
          ],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'Plot A-118 booked for 100000 by Ahmed',
      };

      const result = await service.analyzeMessage(dto);

      expect(result.department).toBe(DepartmentEnum.SALES);
      expect(result.plotId).toBe('A-118');
      expect(result.customerName).toBe('Ahmed');
      expect(result.amount).toBe(100000);
      expect(result.confidenceScore).toBe(0.95);
      expect(result.needsClarification).toBe(false);
    });

    it('should handle FINANCE department routing', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  department: 'FINANCE',
                  amount: 50000,
                  actionType: 'PAYMENT',
                  confidenceScore: 0.9,
                  needsClarification: false,
                }),
              },
            },
          ],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'Payment of 50000 pending',
      };

      const result = await service.analyzeMessage(dto);

      expect(result.department).toBe(DepartmentEnum.FINANCE);
      expect(result.amount).toBe(50000);
    });

    it('should handle RECOVERY department routing', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  department: 'RECOVERY',
                  actionType: 'OUTSTANDING_PAYMENT',
                  confidenceScore: 0.85,
                  needsClarification: false,
                }),
              },
            },
          ],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'You owe payment for plot A-118',
      };

      const result = await service.analyzeMessage(dto);

      expect(result.department).toBe(DepartmentEnum.RECOVERY);
    });

    it('should handle CUSTOMER_SERVICE department routing', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  department: 'CUSTOMER_SERVICE',
                  actionType: 'COMPLAINT',
                  confidenceScore: 0.9,
                  needsClarification: false,
                }),
              },
            },
          ],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'I have an issue with my plot',
      };

      const result = await service.analyzeMessage(dto);

      expect(result.department).toBe(DepartmentEnum.CUSTOMER_SERVICE);
    });

    it('should mark message as needing clarification', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  department: 'SALES',
                  confidenceScore: 0.5,
                  needsClarification: true,
                  clarificationQuestion: 'Which plot are you interested in?',
                }),
              },
            },
          ],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'I want to buy a plot',
      };

      const result = await service.analyzeMessage(dto);

      expect(result.needsClarification).toBe(true);
      expect(result.clarificationQuestion).toBe('Which plot are you interested in?');
      expect(result.confidenceScore).toBe(0.5);
    });

    it('should throw BadRequestException on API error', async () => {
      const mockResponse = {
        ok: false,
        json: vi.fn().mockResolvedValue({
          error: { message: 'API rate limit exceeded' },
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'Test message',
      };

      await expect(service.analyzeMessage(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException on empty response', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [{ message: { content: null } }],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'Test message',
      };

      await expect(service.analyzeMessage(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException on invalid JSON response', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [{ message: { content: 'invalid json {' } }],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'Test message',
      };

      await expect(service.analyzeMessage(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException on network error', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const dto: AnalyzeMessageDto = {
        message: 'Test message',
      };

      await expect(service.analyzeMessage(dto)).rejects.toThrow(BadRequestException);
    });

    it('should include rawExtractedData in response', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  department: 'SALES',
                  plotId: 'B-205',
                  amount: 200000,
                  confidence: 0.92,
                  needsClarification: false,
                }),
              },
            },
          ],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'Plot B-205 for 200000',
      };

      const result = await service.analyzeMessage(dto);

      expect(result.rawExtractedData).toBeDefined();
      expect(result.rawExtractedData.department).toBe('SALES');
      expect(result.rawExtractedData.plotId).toBe('B-205');
    });

    it('should handle optional fields gracefully', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  department: 'CUSTOMER_SERVICE',
                  confidenceScore: 0.8,
                  needsClarification: false,
                }),
              },
            },
          ],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'General inquiry',
      };

      const result = await service.analyzeMessage(dto);

      expect(result.department).toBe(DepartmentEnum.CUSTOMER_SERVICE);
      expect(result.plotId).toBeUndefined();
      expect(result.customerName).toBeUndefined();
      expect(result.amount).toBeUndefined();
    });

    it('should handle FILE_TRANSFER department routing', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  department: 'FILE_TRANSFER',
                  actionType: 'DOCUMENT_REQUEST',
                  confidenceScore: 0.9,
                  needsClarification: false,
                }),
              },
            },
          ],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'Send me the property documents',
      };

      const result = await service.analyzeMessage(dto);

      expect(result.department).toBe(DepartmentEnum.FILE_TRANSFER);
    });

    it('should handle MARKETING department routing', async () => {
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          choices: [
            {
              message: {
                content: JSON.stringify({
                  department: 'MARKETING',
                  actionType: 'PROMOTION_INQUIRY',
                  confidenceScore: 0.85,
                  needsClarification: false,
                }),
              },
            },
          ],
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'What promotions are available?',
      };

      const result = await service.analyzeMessage(dto);

      expect(result.department).toBe(DepartmentEnum.MARKETING);
    });
  });

  describe('error handling', () => {
    it('should log errors properly', async () => {
      const mockResponse = {
        ok: false,
        json: vi.fn().mockResolvedValue({
          error: { message: 'Invalid API key' },
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const dto: AnalyzeMessageDto = {
        message: 'Test',
      };

      await expect(service.analyzeMessage(dto)).rejects.toThrow();
    });

    it('should handle fetch rejection', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Connection refused'));

      const dto: AnalyzeMessageDto = {
        message: 'Test',
      };

      await expect(service.analyzeMessage(dto)).rejects.toThrow(BadRequestException);
    });
  });
});
