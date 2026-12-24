import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { VoiceController } from './voice.controller.js';
import { VoiceService } from './voice.service.js';
import { TranscribeResponseDto } from './dto/transcribe-response.dto.js';

describe('VoiceController', () => {
  let controller: VoiceController;
  let voiceService: VoiceService;

  beforeEach(() => {
    voiceService = {
      transcribeAudio: vi.fn(),
    } as any;

    controller = new VoiceController(voiceService);
    vi.clearAllMocks();
  });

  describe('transcribeAudio', () => {
    it('should transcribe a valid audio file', async () => {
      const mockFile: Express.Multer.File = {
        originalname: 'test.mp3',
        size: 1024 * 100, // 100KB
        mimetype: 'audio/mpeg',
        buffer: Buffer.from('fake audio'),
        fieldname: 'audio',
        encoding: '7bit',
        destination: '',
        filename: 'test.mp3',
        path: '/tmp/test.mp3',
      };

      const mockTranscript: TranscribeResponseDto = {
        transcript: 'Plot A-118 booked for 44 lac',
        language: 'en',
        duration: 5.2,
        confidence: 0.95,
      };

      vi.mocked(voiceService.transcribeAudio).mockResolvedValue(mockTranscript);

      const result = await controller.transcribeAudio(mockFile);

      expect(result.transcript).toBe('Plot A-118 booked for 44 lac');
      expect(result.language).toBe('en');
      expect(voiceService.transcribeAudio).toHaveBeenCalledWith(
        mockFile.buffer,
        mockFile.originalname,
        mockFile.mimetype,
      );
    });

    it('should throw error when no file is provided', async () => {
      await expect(controller.transcribeAudio(undefined)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should handle service errors', async () => {
      const mockFile: Express.Multer.File = {
        originalname: 'test.mp3',
        size: 1024 * 100,
        mimetype: 'audio/mpeg',
        buffer: Buffer.from('fake audio'),
        fieldname: 'audio',
        encoding: '7bit',
        destination: '',
        filename: 'test.mp3',
        path: '/tmp/test.mp3',
      };

      vi.mocked(voiceService.transcribeAudio).mockRejectedValue(
        new BadRequestException('Audio file too large'),
      );

      await expect(controller.transcribeAudio(mockFile)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should transcribe Urdu audio file', async () => {
      const mockFile: Express.Multer.File = {
        originalname: 'urdu-audio.wav',
        size: 1024 * 100,
        mimetype: 'audio/wav',
        buffer: Buffer.from('fake Urdu audio'),
        fieldname: 'audio',
        encoding: '7bit',
        destination: '',
        filename: 'urdu-audio.wav',
        path: '/tmp/urdu-audio.wav',
      };

      const mockTranscript: TranscribeResponseDto = {
        transcript: 'پلاٹ اے-118 بکنگ ہو گیا ہے',
        language: 'ur',
        duration: 3.5,
        confidence: 0.92,
      };

      vi.mocked(voiceService.transcribeAudio).mockResolvedValue(mockTranscript);

      const result = await controller.transcribeAudio(mockFile);

      expect(result.language).toBe('ur');
      expect(result.transcript).toContain('پلاٹ');
    });

    it('should handle different audio formats', async () => {
      const formats = ['mp3', 'wav', 'm4a', 'ogg', 'webm'];

      for (const format of formats) {
        const mockFile: Express.Multer.File = {
          originalname: `test.${format}`,
          size: 1024 * 100,
          mimetype: `audio/${format === 'mp3' ? 'mpeg' : format}`,
          buffer: Buffer.from(`fake ${format} audio`),
          fieldname: 'audio',
          encoding: '7bit',
          destination: '',
          filename: `test.${format}`,
          path: `/tmp/test.${format}`,
        };

        const mockTranscript: TranscribeResponseDto = {
          transcript: 'Test transcript',
          language: 'en',
          duration: 2.0,
          confidence: 0.9,
        };

        vi.mocked(voiceService.transcribeAudio).mockResolvedValue(mockTranscript);

        const result = await controller.transcribeAudio(mockFile);

        expect(result.transcript).toBe('Test transcript');
      }
    });

    it('should include all response fields', async () => {
      const mockFile: Express.Multer.File = {
        originalname: 'test.mp3',
        size: 1024 * 100,
        mimetype: 'audio/mpeg',
        buffer: Buffer.from('fake audio'),
        fieldname: 'audio',
        encoding: '7bit',
        destination: '',
        filename: 'test.mp3',
        path: '/tmp/test.mp3',
      };

      const mockTranscript: TranscribeResponseDto = {
        transcript: 'Full response test',
        language: 'en',
        duration: 4.5,
        confidence: 0.98,
      };

      vi.mocked(voiceService.transcribeAudio).mockResolvedValue(mockTranscript);

      const result = await controller.transcribeAudio(mockFile);

      expect(result).toHaveProperty('transcript');
      expect(result).toHaveProperty('language');
      expect(result).toHaveProperty('duration');
      expect(result).toHaveProperty('confidence');
    });

    it('should handle large audio files up to 25MB', async () => {
      const largeBuffer = Buffer.alloc(25 * 1024 * 1024);
      const mockFile: Express.Multer.File = {
        originalname: 'large.mp3',
        size: 25 * 1024 * 1024,
        mimetype: 'audio/mpeg',
        buffer: largeBuffer,
        fieldname: 'audio',
        encoding: '7bit',
        destination: '',
        filename: 'large.mp3',
        path: '/tmp/large.mp3',
      };

      const mockTranscript: TranscribeResponseDto = {
        transcript: 'Large file transcript',
        language: 'en',
        duration: 60.0,
        confidence: 0.9,
      };

      vi.mocked(voiceService.transcribeAudio).mockResolvedValue(mockTranscript);

      const result = await controller.transcribeAudio(mockFile);

      expect(result.transcript).toBe('Large file transcript');
    });

    it('should pass correct parameters to service', async () => {
      const mockFile: Express.Multer.File = {
        originalname: 'test.m4a',
        size: 1024 * 50,
        mimetype: 'audio/mp4',
        buffer: Buffer.from('fake m4a audio'),
        fieldname: 'audio',
        encoding: '7bit',
        destination: '',
        filename: 'test.m4a',
        path: '/tmp/test.m4a',
      };

      const mockTranscript: TranscribeResponseDto = {
        transcript: 'Test',
        language: 'en',
        confidence: 0.9,
      };

      vi.mocked(voiceService.transcribeAudio).mockResolvedValue(mockTranscript);

      await controller.transcribeAudio(mockFile);

      expect(voiceService.transcribeAudio).toHaveBeenCalledWith(
        mockFile.buffer,
        'test.m4a',
        'audio/mp4',
      );
    });

    it('should handle service returning minimal response', async () => {
      const mockFile: Express.Multer.File = {
        originalname: 'test.mp3',
        size: 1024 * 100,
        mimetype: 'audio/mpeg',
        buffer: Buffer.from('fake audio'),
        fieldname: 'audio',
        encoding: '7bit',
        destination: '',
        filename: 'test.mp3',
        path: '/tmp/test.mp3',
      };

      const mockTranscript: TranscribeResponseDto = {
        transcript: 'Minimal response',
        language: 'en',
      };

      vi.mocked(voiceService.transcribeAudio).mockResolvedValue(mockTranscript);

      const result = await controller.transcribeAudio(mockFile);

      expect(result.transcript).toBe('Minimal response');
      expect(result.language).toBe('en');
    });
  });

  describe('error handling', () => {
    it('should handle transcription service errors', async () => {
      const mockFile: Express.Multer.File = {
        originalname: 'test.mp3',
        size: 1024 * 100,
        mimetype: 'audio/mpeg',
        buffer: Buffer.from('fake audio'),
        fieldname: 'audio',
        encoding: '7bit',
        destination: '',
        filename: 'test.mp3',
        path: '/tmp/test.mp3',
      };

      vi.mocked(voiceService.transcribeAudio).mockRejectedValue(
        new BadRequestException('API error'),
      );

      await expect(controller.transcribeAudio(mockFile)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should handle unexpected service errors', async () => {
      const mockFile: Express.Multer.File = {
        originalname: 'test.mp3',
        size: 1024 * 100,
        mimetype: 'audio/mpeg',
        buffer: Buffer.from('fake audio'),
        fieldname: 'audio',
        encoding: '7bit',
        destination: '',
        filename: 'test.mp3',
        path: '/tmp/test.mp3',
      };

      vi.mocked(voiceService.transcribeAudio).mockRejectedValue(
        new Error('Unexpected error'),
      );

      await expect(controller.transcribeAudio(mockFile)).rejects.toThrow();
    });
  });
});
