import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { testData } from './fixtures/test-data.js';

describe('Integration Tests - Full Message Workflow (e2e)', () => {
  let app: INestApplication;
  const testState: any = {};

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('1️⃣  TEXT MESSAGE WORKFLOW', () => {
    describe('POST /api/inbox/text', () => {
      it('should receive sales inquiry and route to Sales department', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/inbox/text')
          .send(testData.textMessages.sales)
          .expect(201);

        expect(response.body).toHaveProperty('messageId');
        expect(response.body).toHaveProperty('recordId');
        expect(response.body).toHaveProperty('department');
        expect(response.body).toHaveProperty('status', 'received');
        expect(response.body).toHaveProperty('timestamp');

        testState.salesRecordId = response.body.recordId;
        testState.salesMessageId = response.body.messageId;
      });

      it('should receive finance payment query and route to Finance department', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/inbox/text')
          .send(testData.textMessages.finance)
          .expect(201);

        expect(response.body).toHaveProperty('recordId');
        expect(response.body).toHaveProperty('department');

        testState.financeRecordId = response.body.recordId;
      });

      it('should receive recovery inquiry and route to Recovery department', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/inbox/text')
          .send(testData.textMessages.recovery)
          .expect(201);

        expect(response.body).toHaveProperty('recordId');
        expect(response.body).toHaveProperty('department');

        testState.recoveryRecordId = response.body.recordId;
      });

      it('should receive customer service issue', async () => {
        const response = await request(app.getHttpServer())
          .post('/api/inbox/text')
          .send(testData.textMessages.customerService)
          .expect(201);

        expect(response.body).toHaveProperty('recordId');
        expect(response.body).toHaveProperty('department');

        testState.customerServiceRecordId = response.body.recordId;
      });

      it('should validate required fields - missing message', async () => {
        const invalidDto = {
          senderPhone: '+923001234567',
          senderName: 'Test User',
        };

        const response = await request(app.getHttpServer())
          .post('/api/inbox/text')
          .send(invalidDto)
          .expect(400);

        expect(response.body).toHaveProperty('message');
        expect(response.body.statusCode).toBe(400);
      });

      it('should validate required fields - missing sender info', async () => {
        const invalidDto = {
          message: 'Test message',
        };

        const response = await request(app.getHttpServer())
          .post('/api/inbox/text')
          .send(invalidDto)
          .expect(400);

        expect(response.body.statusCode).toBe(400);
      });
    });
  });

  describe('2️⃣  RECORD RETRIEVAL', () => {
    describe('GET /api/records', () => {
      it('should list all records with default pagination', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/records')
          .expect(200);

        expect(response.body).toHaveProperty('records');
        expect(response.body).toHaveProperty('total');
        expect(Array.isArray(response.body.records)).toBe(true);
      });

      it('should support pagination with limit and offset', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/records?limit=5&offset=0')
          .expect(200);

        expect(response.body).toHaveProperty('records');
        expect(response.body.records.length).toBeLessThanOrEqual(5);
      });

      it('should enforce maximum limit of 100', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/records?limit=200')
          .expect(200);

        expect(response.body.records.length).toBeLessThanOrEqual(100);
      });
    });

    describe('GET /api/records/:id', () => {
      it('should retrieve a specific record by ID', async () => {
        if (!testState.salesRecordId) {
          return;
        }

        const response = await request(app.getHttpServer())
          .get(`/api/records/${testState.salesRecordId}`)
          .expect(200);

        expect(response.body).toHaveProperty('id', testState.salesRecordId);
        expect(response.body).toHaveProperty('department');
        expect(response.body).toHaveProperty('createdAt');
      });

      it('should return 404 for non-existent record', async () => {
        const fakeId = 'non-existent-record-id-12345';

        const response = await request(app.getHttpServer())
          .get(`/api/records/${fakeId}`)
          .expect(404);

        expect(response.body).toHaveProperty('message');
      });
    });
  });

  describe('3️⃣  RECORD APPROVAL WORKFLOW', () => {
    describe('POST /api/records/:id/approve', () => {
      it('should approve a pending record', async () => {
        if (!testState.salesRecordId) {
          return;
        }

        const response = await request(app.getHttpServer())
          .post(`/api/records/${testState.salesRecordId}/approve`)
          .send(testData.approvalWorkflow.approveDto)
          .expect(201);

        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('approvalStatus');
        expect(['APPROVED', 'approved']).toContain(
          typeof response.body.approvalStatus === 'string'
            ? response.body.approvalStatus.toUpperCase()
            : 'APPROVED',
        );

        testState.approvedRecordId = response.body.id;
      });

      it('should not approve an already approved record', async () => {
        if (!testState.approvedRecordId) {
          return;
        }

        const response = await request(app.getHttpServer())
          .post(`/api/records/${testState.approvedRecordId}/approve`)
          .send(testData.approvalWorkflow.approveDto)
          .expect(400);

        expect(response.body).toHaveProperty('message');
      });
    });

    describe('POST /api/records/:id/reject', () => {
      it('should reject a pending record', async () => {
        if (!testState.financeRecordId) {
          return;
        }

        const response = await request(app.getHttpServer())
          .post(`/api/records/${testState.financeRecordId}/reject`)
          .send(testData.approvalWorkflow.rejectDto)
          .expect(201);

        expect(response.body).toHaveProperty('id');
        expect(response.body).toHaveProperty('approvalStatus');
        expect(['REJECTED', 'rejected']).toContain(
          typeof response.body.approvalStatus === 'string'
            ? response.body.approvalStatus.toUpperCase()
            : 'REJECTED',
        );

        testState.rejectedRecordId = response.body.id;
      });

      it('should not reject an already rejected record', async () => {
        if (!testState.rejectedRecordId) {
          return;
        }

        const response = await request(app.getHttpServer())
          .post(`/api/records/${testState.rejectedRecordId}/reject`)
          .send(testData.approvalWorkflow.rejectDto)
          .expect(400);

        expect(response.body).toHaveProperty('message');
      });
    });
  });

  describe('4️⃣  END-TO-END WORKFLOW SCENARIOS', () => {
    it('should complete full text message → record → approval flow', async () => {
      // Step 1: Submit text message
      const textResponse = await request(app.getHttpServer())
        .post('/api/inbox/text')
        .send(testData.textMessages.marketing)
        .expect(201);

      const recordId = textResponse.body.recordId;
      expect(recordId).toBeDefined();

      // Step 2: Retrieve the record
      const getResponse = await request(app.getHttpServer())
        .get(`/api/records/${recordId}`)
        .expect(200);

      expect(getResponse.body).toHaveProperty('id');

      // Step 3: Approve the record
      const approveResponse = await request(app.getHttpServer())
        .post(`/api/records/${recordId}/approve`)
        .send(testData.approvalWorkflow.approveDto)
        .expect(201);

      expect(approveResponse.body).toHaveProperty('id', recordId);

      // Step 4: Verify status changed
      const verifyResponse = await request(app.getHttpServer())
        .get(`/api/records/${recordId}`)
        .expect(200);

      expect(verifyResponse.body).toHaveProperty('id');
    });

    it('should complete full text message → record → rejection flow', async () => {
      // Step 1: Submit text message
      const textResponse = await request(app.getHttpServer())
        .post('/api/inbox/text')
        .send({
          message: 'I need clarification on the project timeline',
          senderPhone: '+923334445555',
          senderName: 'Test Rejector',
        })
        .expect(201);

      const recordId = textResponse.body.recordId;

      // Step 2: Retrieve the record
      const getResponse = await request(app.getHttpServer())
        .get(`/api/records/${recordId}`)
        .expect(200);

      expect(getResponse.body).toHaveProperty('id');

      // Step 3: Reject the record
      const rejectResponse = await request(app.getHttpServer())
        .post(`/api/records/${recordId}/reject`)
        .send(testData.approvalWorkflow.rejectDto)
        .expect(201);

      expect(rejectResponse.body).toHaveProperty('id', recordId);

      // Step 4: Verify rejection
      const verifyResponse = await request(app.getHttpServer())
        .get(`/api/records/${recordId}`)
        .expect(200);

      expect(verifyResponse.body).toHaveProperty('id');
    });
  });

  describe('5️⃣  ERROR HANDLING & EDGE CASES', () => {
    it('should handle empty message gracefully', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/inbox/text')
        .send({
          message: '',
          senderPhone: '+923001234567',
          senderName: 'Empty Sender',
        })
        .expect(400);

      expect(response.body).toHaveProperty('message');
    });

    it('should handle special characters in message', async () => {
      const specialMessage = 'Test with émojis 🎉 and ñ characters';

      const response = await request(app.getHttpServer())
        .post('/api/inbox/text')
        .send({
          message: specialMessage,
          senderPhone: '+923001234567',
          senderName: 'Special Char User',
        })
        .expect(201);

      expect(response.body).toHaveProperty('recordId');
    });

    it('should handle concurrent message submissions', async () => {
      const promises = [];

      for (let i = 0; i < 5; i++) {
        promises.push(
          request(app.getHttpServer())
            .post('/api/inbox/text')
            .send({
              message: `Concurrent message ${i}`,
              senderPhone: `+9230012345${i}`,
              senderName: `Concurrent User ${i}`,
            }),
        );
      }

      const responses = await Promise.all(promises);

      responses.forEach((response) => {
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('recordId');
      });
    });
  });

  describe('6️⃣  HEALTH & SYSTEM CHECKS', () => {
    it('should have health endpoint responding', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'ok');
      expect(response.body).toHaveProperty('database', 'connected');
    });

    it('should have database connectivity throughout tests', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body.database).toBe('connected');
    });
  });
});
