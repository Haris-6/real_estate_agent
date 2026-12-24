import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { OpenAiService } from '../openai/openai.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { ProcessMessageDto } from './dto/process-message.dto.js';
import { AgentResponseDto } from './dto/agent-response.dto.js';
import { AGENT_TOOLS } from './tools/tool-definitions.js';
import { AnalyzeMessageDto } from '../openai/dto/analyze-message.dto.js';
import { DepartmentEnum } from '../openai/dto/analyzed-message.dto.js';

@Injectable()
export class AgentService {
  private logger = new Logger('AgentService');

  constructor(
    private openAiService: OpenAiService,
    private prismaService: PrismaService,
  ) {}

  async processMessage(dto: ProcessMessageDto): Promise<AgentResponseDto> {
    try {
      this.logger.log(`Processing message: "${dto.message.substring(0, 50)}..."`);

      // Step 1: Initial message analysis
      const analyzed = await this.openAiService.analyzeMessage({
        message: dto.message,
      } as AnalyzeMessageDto);

      const toolsUsed: string[] = [];

      // Step 2: Execute tools if needed
      let enhancedData = { ...analyzed.rawExtractedData };

      if (analyzed.plotId) {
        const plotInfo = await this.lookupPlot(analyzed.plotId);
        if (plotInfo) {
          enhancedData.plotInfo = plotInfo;
          toolsUsed.push('lookup_plot');
        }
      }

      if (analyzed.phone || dto.senderPhone) {
        const phone = (analyzed.phone || dto.senderPhone) as string;
        const customerInfo = await this.lookupCustomer(phone);
        if (customerInfo) {
          enhancedData.customerInfo = customerInfo;
          toolsUsed.push('lookup_customer');

          // If customer found, lookup payment history
          if (customerInfo.id) {
            const paymentHistory = await this.lookupPaymentHistory(customerInfo.id);
            if (paymentHistory.length > 0) {
              enhancedData.paymentHistory = paymentHistory;
              toolsUsed.push('lookup_payment_history');
            }
          }
        }
      }

      // Step 3: Create record in database
      const prisma = this.prismaService.getClient();
      const record = await prisma.record.create({
        data: {
          department: analyzed.department,
          plotId: analyzed.plotId,
          customerId: enhancedData.customerInfo?.id,
          customerName: analyzed.customerName || enhancedData.customerInfo?.name,
          phone: analyzed.phone || dto.senderPhone,
          amount: analyzed.amount ? parseFloat(analyzed.amount.toString()) : null,
          actionType: analyzed.actionType,
          confidenceScore: analyzed.confidenceScore,
          needsClarification: analyzed.needsClarification,
          clarificationQuestion: analyzed.clarificationQuestion,
          rawExtractedData: enhancedData,
          approvalStatus: 'PENDING',
        },
      });

      this.logger.log(
        `Record created: ${record.id} - Department: ${analyzed.department}, Confidence: ${analyzed.confidenceScore}`,
      );

      return {
        recordId: record.id,
        department: analyzed.department as DepartmentEnum,
        plotId: analyzed.plotId,
        customerId: enhancedData.customerInfo?.id,
        customerName: analyzed.customerName || enhancedData.customerInfo?.name,
        phone: analyzed.phone || dto.senderPhone,
        amount: analyzed.amount,
        actionType: analyzed.actionType,
        confidenceScore: analyzed.confidenceScore,
        needsClarification: analyzed.needsClarification,
        clarificationQuestion: analyzed.clarificationQuestion,
        toolsUsed,
        rawExtractedData: enhancedData,
      };
    } catch (error) {
      this.logger.error('Failed to process message', error);
      throw new BadRequestException(
        `Failed to process message: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
    }
  }

  private async lookupPlot(plotNumber: string): Promise<any> {
    try {
      const prisma = this.prismaService.getClient();
      const plot = await prisma.plot.findUnique({
        where: { plotNumber },
        select: {
          id: true,
          plotNumber: true,
          block: true,
          size: true,
          price: true,
          status: true,
          bookingDate: true,
          owner: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
      });

      return plot || null;
    } catch (error) {
      this.logger.warn(`Failed to lookup plot ${plotNumber}:`, error);
      return null;
    }
  }

  private async lookupCustomer(phone: string): Promise<any> {
    try {
      const prisma = this.prismaService.getClient();
      const customer = await prisma.customer.findUnique({
        where: { phone },
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          cnic: true,
          plots: {
            select: {
              id: true,
              plotNumber: true,
              status: true,
            },
          },
        },
      });

      return customer || null;
    } catch (error) {
      this.logger.warn(`Failed to lookup customer ${phone}:`, error);
      return null;
    }
  }

  private async lookupPaymentHistory(customerId: string, limit: number = 5): Promise<any[]> {
    try {
      const prisma = this.prismaService.getClient();
      const payments = await prisma.payment.findMany({
        where: { customerId },
        take: limit,
        orderBy: { paymentDate: 'desc' },
        select: {
          id: true,
          amount: true,
          paymentDate: true,
          status: true,
          paymentMethod: true,
          plot: {
            select: {
              plotNumber: true,
            },
          },
        },
      });

      return payments;
    } catch (error) {
      this.logger.warn(`Failed to lookup payment history for ${customerId}:`, error);
      return [];
    }
  }
}
