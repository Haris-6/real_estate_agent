import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ImageService } from './image.service.js';
import { BadRequestException } from '@nestjs/common';

// Set environment variable for tests
process.env.OPENAI_API_KEY = 'test-key-for-testing';

describe('ImageService', () => {
  let service: ImageService;

  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
    service = new ImageService();
  });

  describe('extractText - File Validation', () => {
    it('should reject unsupported file format', async () => {
      const textBuffer = Buffer.from('test content');

      await expect(
        service.extractText(textBuffer, 'test.txt', 'text/plain'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should reject files larger than 20MB', async () => {
      const largeBuffer = Buffer.alloc(21 * 1024 * 1024);

      await expect(
        service.extractText(largeBuffer, 'large.jpg', 'image/jpeg'),
      ).rejects.toThrow('Image file too large');
    });

    it('should accept valid file size (under 20MB)', async () => {
      const validBuffer = Buffer.alloc(5 * 1024 * 1024);

      // Mock Vision API
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'Sample text from image',
              },
            },
          ],
        }),
      });

      const result = await service.extractText(validBuffer, 'test.jpg', 'image/jpeg');
      expect(result.extractedText).toBeDefined();
    });
  });

  describe('extractText - Format Support', () => {
    it('should support JPG format', async () => {
      const buffer = Buffer.from('fake jpg data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Text from JPG' } }],
        }),
      });

      const result = await service.extractText(buffer, 'photo.jpg', 'image/jpeg');
      expect(result.extractedText).toBe('Text from JPG');
      expect(result.source).toBe('vision_api');
    });

    it('should support PNG format', async () => {
      const buffer = Buffer.from('fake png data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Text from PNG' } }],
        }),
      });

      const result = await service.extractText(buffer, 'image.png', 'image/png');
      expect(result.extractedText).toBe('Text from PNG');
    });

    it('should support WebP format', async () => {
      const buffer = Buffer.from('fake webp data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Text from WebP' } }],
        }),
      });

      const result = await service.extractText(buffer, 'image.webp', 'image/webp');
      expect(result.extractedText).toBe('Text from WebP');
    });

    it('should support GIF format', async () => {
      const buffer = Buffer.from('fake gif data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Text from GIF' } }],
        }),
      });

      const result = await service.extractText(buffer, 'animation.gif', 'image/gif');
      expect(result.extractedText).toBe('Text from GIF');
    });

    it('should support PDF format', async () => {
      const buffer = Buffer.from('fake pdf data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Text from PDF document' } }],
        }),
      });

      const result = await service.extractText(buffer, 'document.pdf', 'application/pdf');
      expect(result.extractedText).toBe('Text from PDF document');
    });
  });

  describe('extractText - Vision API', () => {
    it('should extract text using Vision API successfully', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'Plot A-118 booked for 44 lac',
              },
            },
          ],
        }),
      });

      const result = await service.extractText(buffer, 'property.jpg', 'image/jpeg');

      expect(result.extractedText).toBe('Plot A-118 booked for 44 lac');
      expect(result.confidence).toBe(0.95);
      expect(result.source).toBe('vision_api');
    });

    it('should detect English language', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'This is English text',
              },
            },
          ],
        }),
      });

      const result = await service.extractText(buffer, 'text.jpg', 'image/jpeg');
      expect(result.language).toBe('en');
    });

    it('should detect Urdu language', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'یہ اردو متن ہے',
              },
            },
          ],
        }),
      });

      const result = await service.extractText(buffer, 'urdu.jpg', 'image/jpeg');
      expect(result.language).toBe('ur');
    });

    it('should detect mixed language', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'Plot A-118 کی قیمت ہے 44 lac',
              },
            },
          ],
        }),
      });

      const result = await service.extractText(buffer, 'mixed.jpg', 'image/jpeg');
      expect(result.language).toBe('mixed');
    });

    it('should handle Vision API error response', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        text: async () => 'Invalid image format',
      });

      await expect(
        service.extractText(buffer, 'invalid.jpg', 'image/jpeg'),
      ).rejects.toThrow();
    });

    it('should handle Vision API network error', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      await expect(
        service.extractText(buffer, 'photo.jpg', 'image/jpeg'),
      ).rejects.toThrow();
    });
  });

  describe('extractText - Error Handling', () => {
    it('should handle empty extracted text from Vision API', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: '',
              },
            },
          ],
        }),
      });

      await expect(
        service.extractText(buffer, 'blank.jpg', 'image/jpeg'),
      ).rejects.toThrow('No text extracted');
    });

    it('should handle missing choices in Vision API response', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [],
        }),
      });

      await expect(
        service.extractText(buffer, 'photo.jpg', 'image/jpeg'),
      ).rejects.toThrow();
    });

    it('should throw BadRequestException for invalid file', async () => {
      const buffer = Buffer.from('not an image');

      await expect(
        service.extractText(buffer, 'file.docx', 'application/msword'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should log errors properly', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        text: async () => 'Server error',
      });

      const spy = vi.spyOn(service['logger'], 'error');

      try {
        await service.extractText(buffer, 'test.jpg', 'image/jpeg');
      } catch {
        // Expected to throw
      }

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('extractText - Confidence Scores', () => {
    it('should return high confidence for Vision API (0.95)', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content: 'Text extracted',
              },
            },
          ],
        }),
      });

      const result = await service.extractText(buffer, 'photo.jpg', 'image/jpeg');
      expect(result.confidence).toBe(0.95);
    });
  });

  describe('extractText - File Extension Handling', () => {
    it('should handle filename with multiple dots', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Text' } }],
        }),
      });

      const result = await service.extractText(
        buffer,
        'my.photo.backup.jpg',
        'image/jpeg',
      );
      expect(result.extractedText).toBe('Text');
    });

    it('should handle case-insensitive file extensions', async () => {
      const buffer = Buffer.from('image data');

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          choices: [{ message: { content: 'Text' } }],
        }),
      });

      const result = await service.extractText(
        buffer,
        'PHOTO.JPG',
        'image/jpeg',
      );
      expect(result.extractedText).toBe('Text');
    });
  });
});
