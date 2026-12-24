import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ImageController } from './image.controller.js';
import { ImageService } from './image.service.js';
import { BadRequestException } from '@nestjs/common';

// Set environment variable for tests
process.env.OPENAI_API_KEY = 'test-key-for-testing';

describe('ImageController', () => {
  let controller: ImageController;
  let service: ImageService;

  beforeEach(() => {
    service = new ImageService();
    controller = new ImageController(service);
    vi.spyOn(service, 'extractText').mockImplementation(vi.fn());
  });

  describe('extractImage - File Upload', () => {
    it('should reject request without file', async () => {
      await expect(controller.extractImage(undefined)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should extract text from JPG file', async () => {
      const file: any = {
        buffer: Buffer.from('jpg data'),
        originalname: 'photo.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'Text from photo',
        confidence: 0.95,
        language: 'en',
        source: 'vision_api',
      });

      const result = await controller.extractImage(file);

      expect(result.extractedText).toBe('Text from photo');
      expect(service.extractText).toHaveBeenCalledWith(
        file.buffer,
        file.originalname,
        file.mimetype,
      );
    });

    it('should extract text from PNG file', async () => {
      const file: any = {
        buffer: Buffer.from('png data'),
        originalname: 'image.png',
        mimetype: 'image/png',
        size: 100000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'Text from PNG',
        confidence: 0.92,
        language: 'en',
        source: 'vision_api',
      });

      const result = await controller.extractImage(file);

      expect(result.extractedText).toBe('Text from PNG');
    });

    it('should extract text from WebP file', async () => {
      const file: any = {
        buffer: Buffer.from('webp data'),
        originalname: 'image.webp',
        mimetype: 'image/webp',
        size: 75000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'Text from WebP',
        confidence: 0.90,
        language: 'en',
        source: 'vision_api',
      });

      const result = await controller.extractImage(file);

      expect(result.extractedText).toBe('Text from WebP');
    });

    it('should extract text from PDF file', async () => {
      const file: any = {
        buffer: Buffer.from('pdf data'),
        originalname: 'document.pdf',
        mimetype: 'application/pdf',
        size: 150000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'Text from PDF document',
        confidence: 0.93,
        language: 'en',
        source: 'vision_api',
      });

      const result = await controller.extractImage(file);

      expect(result.extractedText).toBe('Text from PDF document');
    });
  });

  describe('extractImage - Language Detection', () => {
    it('should detect English text', async () => {
      const file: any = {
        buffer: Buffer.from('image data'),
        originalname: 'english.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'This is English text',
        confidence: 0.95,
        language: 'en',
        source: 'vision_api',
      });

      const result = await controller.extractImage(file);

      expect(result.language).toBe('en');
    });

    it('should detect Urdu text', async () => {
      const file: any = {
        buffer: Buffer.from('image data'),
        originalname: 'urdu.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'یہ اردو متن ہے',
        confidence: 0.92,
        language: 'ur',
        source: 'vision_api',
      });

      const result = await controller.extractImage(file);

      expect(result.language).toBe('ur');
    });

    it('should detect mixed language text', async () => {
      const file: any = {
        buffer: Buffer.from('image data'),
        originalname: 'mixed.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'Plot A-118 کی قیمت ہے 44 lac',
        confidence: 0.88,
        language: 'mixed',
        source: 'vision_api',
      });

      const result = await controller.extractImage(file);

      expect(result.language).toBe('mixed');
    });
  });

  describe('extractImage - Source Information', () => {
    it('should indicate Vision API as source', async () => {
      const file: any = {
        buffer: Buffer.from('image data'),
        originalname: 'photo.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'Text from Vision API',
        confidence: 0.95,
        language: 'en',
        source: 'vision_api',
      });

      const result = await controller.extractImage(file);

      expect(result.source).toBe('vision_api');
    });

    it('should indicate Tesseract as source when Vision fails', async () => {
      const file: any = {
        buffer: Buffer.from('image data'),
        originalname: 'photo.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'Text from Tesseract',
        confidence: 0.80,
        language: 'en',
        source: 'tesseract',
      });

      const result = await controller.extractImage(file);

      expect(result.source).toBe('tesseract');
    });
  });

  describe('extractImage - Error Handling', () => {
    it('should handle unsupported file format error', async () => {
      const file: any = {
        buffer: Buffer.from('text content'),
        originalname: 'file.txt',
        mimetype: 'text/plain',
        size: 1000,
      };

      vi.spyOn(service, 'extractText').mockRejectedValue(
        new BadRequestException('Unsupported format'),
      );

      await expect(controller.extractImage(file)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should handle file size error', async () => {
      const file: any = {
        buffer: Buffer.alloc(25 * 1024 * 1024),
        originalname: 'large.jpg',
        mimetype: 'image/jpeg',
        size: 25 * 1024 * 1024,
      };

      vi.spyOn(service, 'extractText').mockRejectedValue(
        new BadRequestException('File too large'),
      );

      await expect(controller.extractImage(file)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should handle Vision API error', async () => {
      const file: any = {
        buffer: Buffer.from('image data'),
        originalname: 'photo.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockRejectedValue(
        new BadRequestException('Vision API error'),
      );

      await expect(controller.extractImage(file)).rejects.toThrow(
        'Vision API error',
      );
    });

    it('should handle Tesseract error', async () => {
      const file: any = {
        buffer: Buffer.from('image data'),
        originalname: 'photo.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockRejectedValue(
        new BadRequestException('Tesseract error'),
      );

      await expect(controller.extractImage(file)).rejects.toThrow(
        'Tesseract error',
      );
    });

    it('should handle no text extracted error', async () => {
      const file: any = {
        buffer: Buffer.from('blank image'),
        originalname: 'blank.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockRejectedValue(
        new BadRequestException('No text extracted'),
      );

      await expect(controller.extractImage(file)).rejects.toThrow(
        'No text extracted',
      );
    });

    it('should handle corrupted image error', async () => {
      const file: any = {
        buffer: Buffer.from('corrupted'),
        originalname: 'corrupted.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockRejectedValue(
        new BadRequestException('Invalid image'),
      );

      await expect(controller.extractImage(file)).rejects.toThrow(
        'Invalid image',
      );
    });
  });

  describe('extractImage - Response Format', () => {
    it('should return proper response format', async () => {
      const file: any = {
        buffer: Buffer.from('image data'),
        originalname: 'photo.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'Sample text',
        confidence: 0.95,
        language: 'en',
        source: 'vision_api',
      });

      const result = await controller.extractImage(file);

      expect(result).toHaveProperty('extractedText');
      expect(result).toHaveProperty('confidence');
      expect(result).toHaveProperty('language');
      expect(result).toHaveProperty('source');
      expect(typeof result.extractedText).toBe('string');
      expect(typeof result.confidence).toBe('number');
      expect(typeof result.language).toBe('string');
      expect(typeof result.source).toBe('string');
    });

    it('should have confidence between 0 and 1', async () => {
      const file: any = {
        buffer: Buffer.from('image data'),
        originalname: 'photo.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      vi.spyOn(service, 'extractText').mockResolvedValue({
        extractedText: 'Text',
        confidence: 0.92,
        language: 'en',
        source: 'vision_api',
      });

      const result = await controller.extractImage(file);

      expect(result.confidence).toBeGreaterThanOrEqual(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    });
  });

  describe('extractImage - Multiple File Types Sequential', () => {
    it('should handle JPG then PNG uploads', async () => {
      const jpgFile: any = {
        buffer: Buffer.from('jpg'),
        originalname: 'photo.jpg',
        mimetype: 'image/jpeg',
        size: 50000,
      };

      const pngFile: any = {
        buffer: Buffer.from('png'),
        originalname: 'image.png',
        mimetype: 'image/png',
        size: 75000,
      };

      vi.spyOn(service, 'extractText')
        .mockResolvedValueOnce({
          extractedText: 'JPG text',
          confidence: 0.95,
          language: 'en',
          source: 'vision_api',
        })
        .mockResolvedValueOnce({
          extractedText: 'PNG text',
          confidence: 0.93,
          language: 'en',
          source: 'vision_api',
        });

      const result1 = await controller.extractImage(jpgFile);
      const result2 = await controller.extractImage(pngFile);

      expect(result1.extractedText).toBe('JPG text');
      expect(result2.extractedText).toBe('PNG text');
    });
  });
});
