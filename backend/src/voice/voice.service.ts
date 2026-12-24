import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { TranscribeResponseDto } from './dto/transcribe-response.dto.js';

@Injectable()
export class VoiceService {
  private logger = new Logger('VoiceService');
  private apiKey: string;
  private apiUrl = 'https://api.openai.com/v1/audio/transcriptions';
  private maxFileSizeBytes = 25 * 1024 * 1024; // 25MB max for Whisper API

  private supportedFormats = ['mp3', 'wav', 'm4a', 'ogg', 'webm', 'flac'];

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is not set');
    }
    this.apiKey = apiKey;
  }

  async transcribeAudio(
    buffer: Buffer,
    filename: string,
    mimeType?: string,
  ): Promise<TranscribeResponseDto> {
    try {
      this.logger.log(`Transcribing audio file: ${filename}`);

      // Validate file size
      if (buffer.length > this.maxFileSizeBytes) {
        throw new BadRequestException(
          `Audio file too large. Maximum size: 25MB, Got: ${(buffer.length / 1024 / 1024).toFixed(2)}MB`,
        );
      }

      // Validate file format
      const extension = this.getFileExtension(filename);
      if (!this.supportedFormats.includes(extension.toLowerCase())) {
        throw new BadRequestException(
          `Unsupported audio format: .${extension}. Supported formats: ${this.supportedFormats.join(', ')}`,
        );
      }

      // Create FormData for API request
      const formData = new FormData();
      const blob = new Blob([new Uint8Array(buffer)], { type: mimeType || this.getMimeType(extension) });
      formData.append('file', blob, filename);
      formData.append('model', 'whisper-1'); // Set to English, Whisper will auto-detect if different

      // Call Whisper API
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error(`Whisper API error (${response.status}): ${errorText}`);
        try {
          const errorData = JSON.parse(errorText);
          throw new BadRequestException(
            `Whisper API error: ${errorData.error?.message || 'Unknown error'}`,
          );
        } catch {
          throw new BadRequestException(
            `Whisper API error (${response.status}): ${errorText}`,
          );
        }
      }

      const data = await response.json();

      if (!data.text) {
        throw new BadRequestException('Empty transcript returned from Whisper API');
      }

      this.logger.log(
        `Audio transcribed successfully: ${data.text.substring(0, 50)}... (Language: ${data.language || 'en'})`,
      );

      return {
        transcript: data.text,
        language: data.language || 'en',
        duration: data.duration,
        confidence: data.confidence || 0.85, // Whisper doesn't return confidence, default to 0.85
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error('Failed to transcribe audio', error);
      throw new BadRequestException(
        `Failed to transcribe audio: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  private getFileExtension(filename: string): string {
    const parts = filename.split('.');
    return parts.length > 1 ? parts[parts.length - 1] : '';
  }

  private getMimeType(extension: string): string {
    const mimeTypes: Record<string, string> = {
      mp3: 'audio/mpeg',
      wav: 'audio/wav',
      m4a: 'audio/mp4',
      ogg: 'audio/ogg',
      webm: 'audio/webm',
      flac: 'audio/flac',
    };

    return mimeTypes[extension.toLowerCase()] || 'audio/mpeg';
  }
}
