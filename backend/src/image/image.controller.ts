import { Controller, Post, UseInterceptors, UploadedFile, Logger, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ImageService } from './image.service.js';
import { ExtractTextResponseDto } from './dto/extract-text-response.dto.js';

interface UploadedFileInterface {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

@Controller('api/inbox/image')
export class ImageController {
  private logger = new Logger('ImageController');

  constructor(private imageService: ImageService) {}

  @Post()
  @UseInterceptors(FileInterceptor('image'))
  async extractImage(@UploadedFile() file?: UploadedFileInterface): Promise<ExtractTextResponseDto> {
    try {
      if (!file) {
        throw new BadRequestException('Image file is required');
      }

      this.logger.log(`Received image file: ${file.originalname} (${file.size} bytes)`);

      const result = await this.imageService.extractText(
        file.buffer,
        file.originalname,
        file.mimetype,
      );

      return result;
    } catch (error) {
      this.logger.error('Failed to extract image text', error);
      throw error;
    }
  }
}
