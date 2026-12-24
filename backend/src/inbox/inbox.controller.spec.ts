import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import supertest from 'supertest';
import { InboxController } from './inbox.controller.js';
import { InboxService } from './inbox.service.js';

describe('InboxController (Integration)', () => {
  let app: INestApplication;
  let inboxService: InboxService;

  const mockInboxService = {
    receiveTextMessage: vi.fn(),
    receiveVoiceMessage: vi.fn(),
    receiveImageMessage: vi.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InboxController],
      providers: [
        {
          provide: InboxService,
          useValue: mockInboxService,
        },
      ],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    inboxService = module.get<InboxService>(InboxService);
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/inbox/text', () => {
    it('should accept valid text message', async () => {
      const mockResponse = {
        messageId: 'msg_123',
        status: 'received',
        timestamp: new Date().toISOString(),
      };

      mockInboxService.receiveTextMessage.mockResolvedValue(mockResponse);

      const response = await supertest(app.getHttpServer())
        .post('/api/inbox/text')
        .send({
          message: 'Plot A-118 booked for 44 lac',
          senderPhone: '0321-1111111',
          senderName: 'Ahmed',
        });

      expect(response.status).toBe(201);
      expect(response.body).toEqual(mockResponse);
      expect(mockInboxService.receiveTextMessage).toHaveBeenCalledWith(
        '0321-1111111',
        'Ahmed',
        'Plot A-118 booked for 44 lac',
      );
    });

    it('should reject empty message', async () => {
      mockInboxService.receiveTextMessage.mockRejectedValue(
        new Error('Message cannot be empty'),
      );

      const response = await supertest(app.getHttpServer())
        .post('/api/inbox/text')
        .send({
          message: '',
          senderPhone: '0321-1111111',
          senderName: 'Ahmed',
        });

      expect(response.status).toBe(400);
    });

    it('should reject missing phone number', async () => {
      const response = await supertest(app.getHttpServer())
        .post('/api/inbox/text')
        .send({
          message: 'Test message',
          senderName: 'Ahmed',
        });

      expect(response.status).toBe(400);
    });

    it('should reject missing sender name', async () => {
      const response = await supertest(app.getHttpServer())
        .post('/api/inbox/text')
        .send({
          message: 'Test message',
          senderPhone: '0321-1111111',
        });

      expect(response.status).toBe(400);
    });

    it('should reject extra fields', async () => {
      const response = await supertest(app.getHttpServer())
        .post('/api/inbox/text')
        .send({
          message: 'Test message',
          senderPhone: '0321-1111111',
          senderName: 'Ahmed',
          extraField: 'should not be here',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/inbox/voice', () => {
    it('should reject voice request without file', async () => {
      const response = await supertest(app.getHttpServer())
        .post('/api/inbox/voice')
        .send({
          senderPhone: '0321-1111111',
          senderName: 'Ahmed',
        });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/inbox/image', () => {
    it('should reject image request without file', async () => {
      const response = await supertest(app.getHttpServer())
        .post('/api/inbox/image')
        .send({
          senderPhone: '0321-1111111',
          senderName: 'Ahmed',
        });

      expect(response.status).toBe(400);
    });
  });
});

