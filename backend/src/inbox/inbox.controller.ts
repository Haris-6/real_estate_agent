import { Controller, Post, Body, UseInterceptors, UploadedFile, Logger, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InboxService, MessageResponse } from './inbox.service.js';
import { ReceiveMessageDto, ReceiveVoiceDto, ReceiveImageDto } from './dto/receive-message.dto.js';
import { AgentService } from '../agent/agent.service.js';
import { VoiceService } from '../voice/voice.service.js';
import { ImageService } from '../image/image.service.js';

@Controller('api/inbox')
export class InboxController {
  private logger = new Logger('InboxController');

  constructor(
    private inboxService: InboxService,
    private agentService: AgentService,
    private voiceService: VoiceService,
    private imageService: ImageService,
  ) {}

  @Post('text')
  async receiveText(@Body() dto: ReceiveMessageDto): Promise<any> {
    try {
      this.logger.debug(`📨 Text endpoint called: ${dto.senderName} (${dto.senderPhone})`);

      // Step 1: Save message to database
      const messageResponse = await this.inboxService.receiveTextMessage(
        dto.senderPhone,
        dto.senderName,
        dto.message,
      );
      this.logger.log(`✅ Message saved: ${messageResponse.messageId}`);

      // Step 2: Call agent to analyze message and create record
      try {
        this.logger.log('🤖 Starting agent processing...');
        const agentResponse = await this.agentService.processMessage({
          message: dto.message,
          senderPhone: dto.senderPhone,
          senderName: dto.senderName,
        });
        this.logger.log(`✅ Record created: ${agentResponse.recordId}`);

        return {
          messageId: messageResponse.messageId,
          recordId: agentResponse.recordId,
          department: agentResponse.department,
          status: 'received',
          timestamp: messageResponse.timestamp,
        };
      } catch (agentError) {
        this.logger.error('❌ Agent processing failed:', agentError instanceof Error ? agentError.message : agentError);
        this.logger.error('Full error:', agentError);
        return {
          messageId: messageResponse.messageId,
          status: 'received',
          message: 'Message saved but processing failed',
          error: agentError instanceof Error ? agentError.message : String(agentError),
          timestamp: messageResponse.timestamp,
        };
      }
    } catch (error) {
      this.logger.error(`❌ Text endpoint error: ${error}`);
      throw error;
    }
  }

  @Post('voice')
  @UseInterceptors(FileInterceptor('audio'))
  async receiveVoice(
    @Body() _dto: ReceiveVoiceDto,
    @UploadedFile() file?: any,
  ): Promise<any> {
    if (!file) {
      throw new BadRequestException('Audio file is required');
    }

    try {
      this.logger.debug(`🎤 Voice endpoint called: ${file.originalname}`);

      // Step 1: Transcribe audio using Whisper API
      this.logger.log('🎤 Extracting transcript from voice...');
      const voiceResponse = await this.voiceService.transcribeAudio(
        file.buffer,
        file.originalname,
        file.mimetype,
      );
      this.logger.log(`✅ Transcript extracted: ${voiceResponse.transcript.substring(0, 50)}...`);

      // Step 2: Save voice message to database
      const messageResponse = await this.inboxService.receiveVoiceMessage(
        'N/A',
        'N/A',
        file.originalname,
      );
      this.logger.log(`✅ Voice message saved: ${messageResponse.messageId}`);

      // Step 3: Call agent to analyze transcript and create record
      try {
        this.logger.log('🤖 Starting agent processing...');
        const agentResponse = await this.agentService.processMessage({
          message: voiceResponse.transcript,
          senderPhone: 'N/A',
          senderName: 'N/A',
        });
        this.logger.log(`✅ Record created: ${agentResponse.recordId}`);

        return {
          messageId: messageResponse.messageId,
          recordId: agentResponse.recordId,
          department: agentResponse.department,
          status: 'received',
          transcript: voiceResponse.transcript,
          timestamp: messageResponse.timestamp,
        };
      } catch (agentError) {
        this.logger.error('❌ Agent processing failed for voice', agentError instanceof Error ? agentError.message : agentError);
        return {
          messageId: messageResponse.messageId,
          status: 'received',
          transcript: voiceResponse.transcript,
          message: 'Voice message saved but processing failed',
          error: agentError instanceof Error ? agentError.message : String(agentError),
          timestamp: messageResponse.timestamp,
        };
      }
    } catch (error) {
      this.logger.error(`❌ Voice endpoint error: ${error}`);
      throw error;
    }
  }

  @Post('image')
  @UseInterceptors(FileInterceptor('image'))
  async receiveImage(
    @Body() _dto: ReceiveImageDto,
    @UploadedFile() file?: any,
  ): Promise<any> {
    if (!file) {
      throw new BadRequestException('Image file is required');
    }

    try {
      this.logger.debug(`🖼️ Image endpoint called: ${file.originalname}`);

      // Step 1: Extract text from image using Vision API
      this.logger.log('🖼️ Extracting text from image...');
      const imageResponse = await this.imageService.extractText(
        file.buffer,
        file.originalname,
        file.mimetype,
      );
      this.logger.log(`✅ Text extracted: ${imageResponse.extractedText.substring(0, 50)}...`);

      // Step 2: Save image message to database
      const messageResponse = await this.inboxService.receiveImageMessage(
        'N/A',
        'N/A',
        file.originalname,
      );
      this.logger.log(`✅ Image message saved: ${messageResponse.messageId}`);

      // Step 3: Call agent to analyze extracted text and create record
      try {
        this.logger.log('🤖 Starting agent processing...');
        const agentResponse = await this.agentService.processMessage({
          message: imageResponse.extractedText,
          senderPhone: 'N/A',
          senderName: 'N/A',
        });
        this.logger.log(`✅ Record created: ${agentResponse.recordId}`);

        return {
          messageId: messageResponse.messageId,
          recordId: agentResponse.recordId,
          department: agentResponse.department,
          status: 'received',
          extractedText: imageResponse.extractedText,
          timestamp: messageResponse.timestamp,
        };
      } catch (agentError) {
        this.logger.error('❌ Agent processing failed for image', agentError instanceof Error ? agentError.message : agentError);
        return {
          messageId: messageResponse.messageId,
          status: 'received',
          extractedText: imageResponse.extractedText,
          message: 'Image message saved but processing failed',
          error: agentError instanceof Error ? agentError.message : String(agentError),
          timestamp: messageResponse.timestamp,
        };
      }
    } catch (error) {
      this.logger.error(`❌ Image endpoint error: ${error}`);
      throw error;
    }
  }
}
