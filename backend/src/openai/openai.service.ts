import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { AnalyzeMessageDto } from './dto/analyze-message.dto.js';
import { AnalyzedMessageDto, DepartmentEnum } from './dto/analyzed-message.dto.js';

@Injectable()
export class OpenAiService {
  private logger = new Logger('OpenAiService');
  private apiKey: string;
  private model: string;
  private apiUrl = 'https://api.openai.com/v1/chat/completions';

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      this.logger.warn('⚠️  OPENAI_API_KEY not set - message analysis will not work until it is configured');
    }
    this.apiKey = apiKey || '';
    this.model = process.env.OPENAI_MODEL || 'gpt-4o';
    this.logger.log(`Using OpenAI model: ${this.model}`);
  }

  async analyzeMessage(dto: AnalyzeMessageDto): Promise<AnalyzedMessageDto> {
    try {
      this.logger.log(`Analyzing message: "${dto.message.substring(0, 50)}..."`);

      const systemPrompt = this.getSystemPrompt();
      const userPrompt = this.getUserPrompt(dto.message);

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
            {
              role: 'user',
              content: userPrompt,
            },
          ],
          temperature: 0.3,
          max_tokens: 500,
          response_format: {
            type: 'json_schema',
            json_schema: {
              name: 'MessageAnalysis',
              strict: true,
              schema: {
                type: 'object',
                properties: {
                  department: {
                    type: 'string',
                    enum: ['SALES', 'FINANCE', 'RECOVERY', 'CUSTOMER_SERVICE', 'MARKETING', 'FILE_TRANSFER'],
                    description: 'Department to route the message to',
                  },
                  plotId: {
                    type: ['string', 'null'],
                    description: 'Plot number if mentioned (e.g., A-118, B-205)',
                  },
                  customerName: {
                    type: ['string', 'null'],
                    description: 'Customer name if mentioned',
                  },
                  phone: {
                    type: ['string', 'null'],
                    description: 'Phone number if mentioned',
                  },
                  amount: {
                    type: ['number', 'null'],
                    description: 'Amount in currency if mentioned',
                  },
                  actionType: {
                    type: ['string', 'null'],
                    description: 'Type of action: PLOT_BOOKING, PAYMENT, INQUIRY, COMPLAINT, etc.',
                  },
                  confidenceScore: {
                    type: 'number',
                    description: 'Confidence score 0-1',
                  },
                  needsClarification: {
                    type: 'boolean',
                    description: 'Whether the message needs human clarification',
                  },
                  clarificationQuestion: {
                    type: ['string', 'null'],
                    description: 'Question to ask for clarification if needed',
                  },
                },
                required: ['department', 'confidenceScore', 'needsClarification', 'plotId', 'customerName', 'phone', 'amount', 'actionType', 'clarificationQuestion'],
                additionalProperties: false,
              },
            },
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        this.logger.error('OpenAI API error', errorData);
        throw new BadRequestException(
          `OpenAI API error: ${errorData.error?.message || 'Unknown error'}`
        );
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;

      if (!content) {
        throw new BadRequestException('Empty response from OpenAI');
      }

      const parsed = JSON.parse(content);
      this.logger.log(
        `Message analyzed - Department: ${parsed.department}, Confidence: ${parsed.confidenceScore}`
      );

      return {
        department: parsed.department as DepartmentEnum,
        plotId: parsed.plotId,
        customerName: parsed.customerName,
        phone: parsed.phone,
        amount: parsed.amount,
        actionType: parsed.actionType,
        confidenceScore: parsed.confidenceScore,
        needsClarification: parsed.needsClarification,
        clarificationQuestion: parsed.clarificationQuestion,
        rawExtractedData: parsed,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      this.logger.error('Failed to analyze message', error);
      throw new BadRequestException(
        `Failed to analyze message: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  private getSystemPrompt(): string {
    return `You are an AI assistant for Ethad Town, a real estate project. Your task is to analyze WhatsApp messages from customers and extract key information.

Extract information about:
1. Department routing: Which department should handle this message? (SALES, FINANCE, RECOVERY, CUSTOMER_SERVICE, MARKETING, FILE_TRANSFER)
2. Plot Information: Plot numbers like A-118, B-205, etc.
3. Customer Details: Names, phone numbers
4. Financial Information: Amounts, payment status
5. Action Type: What is the customer trying to do? (PLOT_BOOKING, PAYMENT, INQUIRY, COMPLAINT, DOCUMENT_REQUEST, etc.)

Guidelines:
- Route SALES inquiries to SALES department
- Route payments and amount discussions to FINANCE
- Route complaints and issues to CUSTOMER_SERVICE
- Route recovery/outstanding to RECOVERY
- Route marketing requests to MARKETING
- Route document/file requests to FILE_TRANSFER
- Be conservative with confidence scores - only 0.9+ if very clear
- If the message is ambiguous, set needsClarification to true and provide a helpful question
- For amounts, extract as numbers (e.g., 100000 not "100000" string)
- Accept Urdu/Roman Urdu text and extract relevant information`;
  }

  private getUserPrompt(message: string): string {
    return `Analyze this customer message and extract information:

Message: "${message}"

Return a JSON object with the extracted information. If a field is not mentioned, omit it (except for required fields).`;
  }
}
