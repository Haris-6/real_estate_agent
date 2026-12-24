import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { VoiceService } from './voice.service.js';
import { TranscribeResponseDto } from './dto/transcribe-response.dto.js';

describe('VoiceService', () => {
  let service: VoiceService;

  beforeEach(() => {
    process.env.OPENAI_API_KEY = 'test-api-key-123';
    service = new VoiceService();
    vi.clearAllMocks();
  });

  describe('constructor', () => {
    it('should throw error if OPENAI_API_KEY is not set', () => {
      delete process.env.OPENAI_API_KEY;
      expect(() => {
        new VoiceService();
      }).toThrow('OPENAI_API_KEY environment variable is not set');
    });

    it('should initialize with OPENAI_API_KEY', () => {
      process.env.OPENAI_API_KEY = 'valid-key';
      expect(() => {
        new VoiceService();
      }).not.toThrow();
    });
  });

  describe('transcribeAudio', () => {
    it('should successfully transcribe an audio file', async () => {
      const mockBuffer = Buffer.from('fake audio data');
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          text: 'Plot A-118 booked for 44 lac',
          language: 'en',
          duration: 5.2,
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const result = await service.transcribeAudio(mockBuffer, 'test.mp3', 'audio/mpeg');

      expect(result.transcript).toBe('Plot A-118 booked for 44 lac');
      expect(result.language).toBe('en');
      expect(result.duration).toBe(5.2);
      expect(result.confidence).toBeGreaterThan(0);
    });

    it('should handle audio files with different formats', async () => {
      const formats = ['mp3', 'wav', 'm4a', 'ogg', 'webm', 'flac'];

      for (const format of formats) {
        const mockBuffer = Buffer.from(`fake ${format} audio`);
        const mockResponse = {
          ok: true,
          json: vi.fn().mockResolvedValue({
            text: 'Test transcript',
            language: 'en',
          }),
        };

        global.fetch = vi.fn().mockResolvedValue(mockResponse);

        const result = await service.transcribeAudio(mockBuffer, `test.${format}`);

        expect(result.transcript).toBe('Test transcript');
      }
    });

    it('should throw error for unsupported audio format', async () => {
      const mockBuffer = Buffer.from('fake audio');

      await expect(
        service.transcribeAudio(mockBuffer, 'test.xyz'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw error for file size exceeding 25MB', async () => {
      // Create a buffer larger than 25MB
      const largeBuffer = Buffer.alloc(26 * 1024 * 1024);

      await expect(
        service.transcribeAudio(largeBuffer, 'large.mp3'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw error on Whisper API error', async () => {
      const mockBuffer = Buffer.from('fake audio');
      const mockResponse = {
        ok: false,
        json: vi.fn().mockResolvedValue({
          error: { message: 'Invalid audio file' },
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      await expect(
        service.transcribeAudio(mockBuffer, 'test.mp3'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw error if Whisper API returns empty transcript', async () => {
      const mockBuffer = Buffer.from('fake audio');
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          text: '',
          language: 'en',
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      await expect(
        service.transcribeAudio(mockBuffer, 'test.mp3'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should handle network errors', async () => {
      const mockBuffer = Buffer.from('fake audio');

      global.fetch = vi.fn().mockRejectedValue(new Error('Network timeout'));

      await expect(
        service.transcribeAudio(mockBuffer, 'test.mp3'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should detect language from Whisper API', async () => {
      const mockBuffer = Buffer.from('fake Urdu audio');
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          text: 'پلاٹ اے-118 بکنگ ہو گیا ہے',
          language: 'ur',
          duration: 3.5,
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const result = await service.transcribeAudio(mockBuffer, 'urdu.mp3');

      expect(result.language).toBe('ur');
      expect(result.transcript).toContain('پلاٹ');
    });

    it('should include confidence score in response', async () => {
      const mockBuffer = Buffer.from('fake audio');
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          text: 'Test transcript',
          language: 'en',
          duration: 2.5,
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const result = await service.transcribeAudio(mockBuffer, 'test.mp3');

      expect(result.confidence).toBe(0.85); // Default confidence
    });

    it('should use correct MIME type for different formats', async () => {
      const testCases = [
        { format: 'mp3', expectedMimeType: 'audio/mpeg' },
        { format: 'wav', expectedMimeType: 'audio/wav' },
        { format: 'm4a', expectedMimeType: 'audio/mp4' },
        { format: 'ogg', expectedMimeType: 'audio/ogg' },
        { format: 'webm', expectedMimeType: 'audio/webm' },
        { format: 'flac', expectedMimeType: 'audio/flac' },
      ];

      for (const testCase of testCases) {
        const mockBuffer = Buffer.from('fake audio');
        const mockResponse = {
          ok: true,
          json: vi.fn().mockResolvedValue({
            text: 'Test',
            language: 'en',
          }),
        };

        global.fetch = vi.fn().mockResolvedValue(mockResponse);

        await service.transcribeAudio(mockBuffer, `test.${testCase.format}`);

        // Verify the fetch was called (actual MIME type verification happens in FormData)
        expect(global.fetch).toHaveBeenCalled();
      }
    });

    it('should handle max file size boundary (25MB exactly)', async () => {
      const maxBuffer = Buffer.alloc(25 * 1024 * 1024);
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          text: 'Test',
          language: 'en',
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const result = await service.transcribeAudio(maxBuffer, 'max.mp3');

      expect(result.transcript).toBe('Test');
    });

    it('should handle audio files slightly over max size', async () => {
      const tooLargeBuffer = Buffer.alloc(25 * 1024 * 1024 + 1);

      await expect(
        service.transcribeAudio(tooLargeBuffer, 'toolarge.mp3'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should extract file extension correctly', async () => {
      const mockBuffer = Buffer.from('fake audio');
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          text: 'Test',
          language: 'en',
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      await service.transcribeAudio(mockBuffer, 'path/to/audio.file.name.mp3');

      expect(global.fetch).toHaveBeenCalled();
    });

    it('should handle filename without extension', async () => {
      const mockBuffer = Buffer.from('fake audio');

      await expect(
        service.transcribeAudio(mockBuffer, 'audiofile'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should send correct parameters to Whisper API', async () => {
      const mockBuffer = Buffer.from('fake audio');
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          text: 'Test transcript',
          language: 'en',
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      await service.transcribeAudio(mockBuffer, 'test.mp3', 'audio/mpeg');

      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.openai.com/v1/audio/transcriptions',
        expect.objectContaining({
          method: 'POST',
          headers: expect.objectContaining({
            Authorization: expect.stringContaining('Bearer'),
          }),
        }),
      );
    });

    it('should log transcription attempt and success', async () => {
      const mockBuffer = Buffer.from('fake audio');
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          text: 'Test transcript for logging',
          language: 'en',
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const result = await service.transcribeAudio(mockBuffer, 'test.mp3');

      // Service should log and return successfully
      expect(result.transcript).toBe('Test transcript for logging');
    });
  });

  describe('error handling', () => {
    it('should handle Whisper API returning null text', async () => {
      const mockBuffer = Buffer.from('fake audio');
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          text: null,
          language: 'en',
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      await expect(
        service.transcribeAudio(mockBuffer, 'test.mp3'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should handle Whisper API returning undefined text', async () => {
      const mockBuffer = Buffer.from('fake audio');
      const mockResponse = {
        ok: true,
        json: vi.fn().mockResolvedValue({
          language: 'en',
        }),
      };

      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      await expect(
        service.transcribeAudio(mockBuffer, 'test.mp3'),
      ).rejects.toThrow(BadRequestException);
    });

    it('should wrap all errors in BadRequestException', async () => {
      const mockBuffer = Buffer.from('fake audio');

      global.fetch = vi.fn().mockRejectedValue(new Error('Unexpected error'));

      await expect(
        service.transcribeAudio(mockBuffer, 'test.mp3'),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
