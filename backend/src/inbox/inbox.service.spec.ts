import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { InboxService } from './inbox.service.js';
import { PrismaService } from '../database/prisma.service.js';

describe('InboxService', () => {
  let service: InboxService;
  let prismaService: PrismaService;

  const mockPrismaClient = {
    message: {
      create: vi.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InboxService,
        {
          provide: PrismaService,
          useValue: {
            getClient: vi.fn(() => mockPrismaClient),
          },
        },
      ],
    }).compile();

    service = module.get<InboxService>(InboxService);
    prismaService = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('receiveTextMessage', () => {
    it('should store text message in database', async () => {
      const mockMessage = {
        id: 'msg_123',
        messageType: 'TEXT',
        originalContent: 'Test message',
        extractedText: 'Test message',
        senderPhone: '0321-1111111',
        senderName: 'Ahmed',
        processingStatus: 'RECEIVED',
        createdAt: new Date(),
      };

      mockPrismaClient.message.create.mockResolvedValue(mockMessage);

      const result = await service.receiveTextMessage(
        '0321-1111111',
        'Ahmed',
        'Test message',
      );

      expect(result.status).toBe('received');
      expect(result.messageId).toBe('msg_123');
      expect(mockPrismaClient.message.create).toHaveBeenCalledWith({
        data: {
          messageType: 'TEXT',
          originalContent: 'Test message',
          extractedText: 'Test message',
          senderPhone: '0321-1111111',
          senderName: 'Ahmed',
          processingStatus: 'RECEIVED',
        },
      });
    });

    it('should throw error on empty message', async () => {
      await expect(
        service.receiveTextMessage('0321-1111111', 'Ahmed', ''),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw error on message exceeding max length', async () => {
      const longMessage = 'a'.repeat(5001);
      await expect(
        service.receiveTextMessage('0321-1111111', 'Ahmed', longMessage),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw error on empty phone', async () => {
      await expect(
        service.receiveTextMessage('', 'Ahmed', 'Test message'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw error on empty sender name', async () => {
      await expect(
        service.receiveTextMessage('0321-1111111', '', 'Test message'),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('receiveVoiceMessage', () => {
    it('should store voice message in database', async () => {
      const mockMessage = {
        id: 'msg_456',
        messageType: 'VOICE',
        originalContent: 'voice.mp3',
        senderPhone: '0321-1111111',
        senderName: 'Ahmed',
        processingStatus: 'RECEIVED',
        createdAt: new Date(),
      };

      mockPrismaClient.message.create.mockResolvedValue(mockMessage);

      const result = await service.receiveVoiceMessage(
        '0321-1111111',
        'Ahmed',
        'voice.mp3',
      );

      expect(result.status).toBe('received');
      expect(result.messageId).toBe('msg_456');
      expect(mockPrismaClient.message.create).toHaveBeenCalledWith({
        data: {
          messageType: 'VOICE',
          originalContent: 'voice.mp3',
          senderPhone: '0321-1111111',
          senderName: 'Ahmed',
          processingStatus: 'RECEIVED',
        },
      });
    });

    it('should validate audio file extension', async () => {
      await expect(
        service.receiveVoiceMessage('0321-1111111', 'Ahmed', 'file.txt'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should accept multiple audio formats', async () => {
      const audioFiles = ['audio.mp3', 'audio.wav', 'audio.m4a', 'audio.ogg'];

      const mockMessage = {
        id: 'msg_123',
        messageType: 'VOICE',
        processingStatus: 'RECEIVED',
      };

      mockPrismaClient.message.create.mockResolvedValue(mockMessage);

      for (const file of audioFiles) {
        const result = await service.receiveVoiceMessage(
          '0321-1111111',
          'Ahmed',
          file,
        );
        expect(result.status).toBe('received');
      }
    });
  });

  describe('receiveImageMessage', () => {
    it('should store image message in database', async () => {
      const mockMessage = {
        id: 'msg_789',
        messageType: 'IMAGE',
        originalContent: 'receipt.jpg',
        senderPhone: '0321-1111111',
        senderName: 'Ahmed',
        processingStatus: 'RECEIVED',
        createdAt: new Date(),
      };

      mockPrismaClient.message.create.mockResolvedValue(mockMessage);

      const result = await service.receiveImageMessage(
        '0321-1111111',
        'Ahmed',
        'receipt.jpg',
      );

      expect(result.status).toBe('received');
      expect(result.messageId).toBe('msg_789');
      expect(mockPrismaClient.message.create).toHaveBeenCalledWith({
        data: {
          messageType: 'IMAGE',
          originalContent: 'receipt.jpg',
          senderPhone: '0321-1111111',
          senderName: 'Ahmed',
          processingStatus: 'RECEIVED',
        },
      });
    });

    it('should validate image file extension', async () => {
      await expect(
        service.receiveImageMessage('0321-1111111', 'Ahmed', 'file.txt'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should accept multiple image formats', async () => {
      const imageFiles = ['image.jpg', 'image.png', 'image.gif', 'image.pdf'];

      const mockMessage = {
        id: 'msg_123',
        messageType: 'IMAGE',
        processingStatus: 'RECEIVED',
      };

      mockPrismaClient.message.create.mockResolvedValue(mockMessage);

      for (const file of imageFiles) {
        const result = await service.receiveImageMessage(
          '0321-1111111',
          'Ahmed',
          file,
        );
        expect(result.status).toBe('received');
      }
    });
  });
});

