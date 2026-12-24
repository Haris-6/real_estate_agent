import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';

export interface MessageResponse {
  messageId: string;
  status: 'received' | 'error';
  message?: string;
  timestamp: string;
}

@Injectable()
export class InboxService {
  private logger = new Logger('InboxService');

  constructor(private prisma: PrismaService) {}

  async receiveTextMessage(
    senderPhone: string,
    senderName: string,
    message: string,
  ): Promise<MessageResponse> {
    try {
      this.validateTextInput(message, senderPhone, senderName);

      const storedMessage = await this.prisma.getClient().message.create({
        data: {
          messageType: 'TEXT',
          originalContent: message,
          extractedText: message,
          senderPhone,
          senderName,
          processingStatus: 'RECEIVED',
        },
      });

      this.logger.log(
        `✅ Text message stored: ${storedMessage.id} from ${senderName} (${senderPhone})`,
      );

      return {
        messageId: storedMessage.id,
        status: 'received',
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      const error = err as Error;
      this.logger.error(`❌ Failed to store text message: ${error.message}`);
      throw new BadRequestException(`Invalid message: ${error.message}`);
    }
  }

  async receiveVoiceMessage(
    senderPhone: string,
    senderName: string,
    filename: string,
  ): Promise<MessageResponse> {
    try {
      this.validateVoiceInput(senderPhone, senderName, filename);

      const storedMessage = await this.prisma.getClient().message.create({
        data: {
          messageType: 'VOICE',
          originalContent: filename,
          senderPhone,
          senderName,
          processingStatus: 'RECEIVED',
        },
      });

      this.logger.log(
        `✅ Voice message stored: ${storedMessage.id} from ${senderName} (${senderPhone})`,
      );

      return {
        messageId: storedMessage.id,
        status: 'received',
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      const error = err as Error;
      this.logger.error(`❌ Failed to store voice message: ${error.message}`);
      throw new BadRequestException(`Invalid voice message: ${error.message}`);
    }
  }

  async receiveImageMessage(
    senderPhone: string,
    senderName: string,
    filename: string,
  ): Promise<MessageResponse> {
    try {
      this.validateImageInput(senderPhone, senderName, filename);

      const storedMessage = await this.prisma.getClient().message.create({
        data: {
          messageType: 'IMAGE',
          originalContent: filename,
          senderPhone,
          senderName,
          processingStatus: 'RECEIVED',
        },
      });

      this.logger.log(
        `✅ Image message stored: ${storedMessage.id} from ${senderName} (${senderPhone})`,
      );

      return {
        messageId: storedMessage.id,
        status: 'received',
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      const error = err as Error;
      this.logger.error(`❌ Failed to store image message: ${error.message}`);
      throw new BadRequestException(`Invalid image message: ${error.message}`);
    }
  }

  private validateTextInput(message: string, phone: string, name: string): void {
    if (!message || message.trim().length === 0) {
      throw new Error('Message cannot be empty');
    }
    if (message.length > 5000) {
      throw new Error('Message exceeds maximum length of 5000 characters');
    }
    if (!phone || phone.trim().length === 0) {
      throw new Error('Phone number is required');
    }
    if (!name || name.trim().length === 0) {
      throw new Error('Sender name is required');
    }
  }

  private validateVoiceInput(phone: string, name: string, filename: string): void {
    if (!filename || filename.trim().length === 0) {
      throw new Error('Filename is required');
    }
    if (!phone || phone.trim().length === 0) {
      throw new Error('Phone number is required');
    }
    if (!name || name.trim().length === 0) {
      throw new Error('Sender name is required');
    }
    const validAudioExtensions = ['.mp3', '.wav', '.m4a', '.ogg', '.webm'];
    const hasValidExtension = validAudioExtensions.some(ext =>
      filename.toLowerCase().endsWith(ext),
    );
    if (!hasValidExtension) {
      throw new Error(
        `Invalid audio format. Allowed: ${validAudioExtensions.join(', ')}`,
      );
    }
  }

  private validateImageInput(phone: string, name: string, filename: string): void {
    if (!filename || filename.trim().length === 0) {
      throw new Error('Filename is required');
    }
    if (!phone || phone.trim().length === 0) {
      throw new Error('Phone number is required');
    }
    if (!name || name.trim().length === 0) {
      throw new Error('Sender name is required');
    }
    const validImageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.pdf'];
    const hasValidExtension = validImageExtensions.some(ext =>
      filename.toLowerCase().endsWith(ext),
    );
    if (!hasValidExtension) {
      throw new Error(
        `Invalid image format. Allowed: ${validImageExtensions.join(', ')}`,
      );
    }
  }
}
