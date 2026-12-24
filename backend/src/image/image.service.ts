import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ExtractTextResponseDto } from './dto/extract-text-response.dto.js';

@Injectable()
export class ImageService {
  private logger = new Logger('ImageService');
  private visionApiKey: string;
  private visionApiUrl = 'https://api.openai.com/v1/chat/completions';
  private maxFileSizeBytes = 20 * 1024 * 1024; // 20MB max

  private supportedFormats = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is not set');
    }
    this.visionApiKey = apiKey;
  }

  async extractText(
    buffer: Buffer,
    filename: string,
    mimeType?: string,
  ): Promise<ExtractTextResponseDto> {
    try {
      this.logger.log(`Extracting text from image: ${filename}`);

      // Validate file size
      if (buffer.length > this.maxFileSizeBytes) {
        throw new BadRequestException(
          `Image file too large. Maximum size: 20MB, Got: ${(buffer.length / 1024 / 1024).toFixed(2)}MB`,
        );
      }

      // Validate file format
      const extension = this.getFileExtension(filename);
      if (!this.supportedFormats.includes(extension.toLowerCase())) {
        throw new BadRequestException(
          `Unsupported image format: .${extension}. Supported formats: ${this.supportedFormats.join(', ')}`,
        );
      }

      // Use Vision API for extraction
      return await this.extractWithVisionApi(buffer, mimeType || this.getMimeType(extension));
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error('Failed to extract text from image', error);
      throw new BadRequestException(
        `Failed to extract text: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  private async extractWithVisionApi(
    buffer: Buffer,
    mimeType: string,
  ): Promise<ExtractTextResponseDto> {
    const base64Image = buffer.toString('base64');
    const mediaType = this.getMediaType(mimeType);

    const response = await fetch(this.visionApiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${this.visionApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'image_url',
                image_url: {
                  url: `data:${mediaType};base64,${base64Image}`,
                },
              },
              {
                type: 'text',
                text: 'Extract all text from this image. Return ONLY the extracted text, nothing else.',
              },
            ],
          },
        ],
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error(`Vision API error (${response.status}): ${errorText}`);
      throw new BadRequestException(`Vision API error: ${errorText}`);
    }

    const data = await response.json() as any;

    if (!data.choices?.[0]?.message?.content) {
      throw new BadRequestException('No text extracted from image');
    }

    const extractedText = data.choices[0].message.content.trim();

    this.logger.log(
      `Text extracted via Vision API: ${extractedText.substring(0, 50)}...`,
    );

    return {
      extractedText,
      confidence: 0.95,
      language: await this.detectLanguage(extractedText),
      source: 'vision_api',
    };
  }

  private async detectLanguage(text: string): Promise<string> {
    // Simple language detection based on character analysis
    const urduPattern = /[\u0600-\u06FF]/g;
    const urduChars = (text.match(urduPattern) || []).length;
    const totalChars = text.length;

    if (totalChars === 0) return 'unknown';

    const urduRatio = urduChars / totalChars;

    if (urduRatio > 0.2) {
      return urduRatio > 0.6 ? 'ur' : 'mixed';
    }

    return 'en';
  }

  private getFileExtension(filename: string): string {
    const parts = filename.split('.');
    return parts.length > 1 ? parts[parts.length - 1] : '';
  }

  private getMimeType(extension: string): string {
    const mimeTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
    };

    return mimeTypes[extension.toLowerCase()] || 'image/jpeg';
  }

  private getMediaType(mimeType: string): string {
    const mediaTypes: Record<string, string> = {
      'image/jpeg': 'image/jpeg',
      'image/png': 'image/png',
      'image/gif': 'image/gif',
      'image/webp': 'image/webp',
    };

    return mediaTypes[mimeType] || 'image/jpeg';
  }
}
