import { Controller, Post, UseInterceptors, UploadedFile, Logger, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { VoiceService } from './voice.service.js';
import { TranscribeResponseDto } from './dto/transcribe-response.dto.js';

interface UploadedFileInterface {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

@Controller('api/voice')
export class VoiceController {
  private logger = new Logger('VoiceController');

  constructor(private voiceService: VoiceService) {}

  @Post('transcribe')
  @UseInterceptors(FileInterceptor('audio'))
  async transcribeAudio(@UploadedFile() file?: UploadedFileInterface): Promise<TranscribeResponseDto> {
    try {
      if (!file) {
        throw new BadRequestException('Audio file is required');
      }

      this.logger.log(`Received audio file: ${file.originalname} (${file.size} bytes)`);

      const result = await this.voiceService.transcribeAudio(
        file.buffer,
        file.originalname,
        file.mimetype,
      );

      return result;
    } catch (error) {
      this.logger.error('Failed to transcribe audio', error);
      throw error;
    }
  }
}
