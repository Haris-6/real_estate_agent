import { DepartmentEnum } from '../../openai/dto/analyzed-message.dto.js';

export class AgentResponseDto {
  recordId: string;
  department: DepartmentEnum;
  plotId?: string;
  customerId?: string;
  customerName?: string;
  phone?: string;
  amount?: number;
  actionType?: string;
  confidenceScore: number;
  needsClarification: boolean;
  clarificationQuestion?: string;
  toolsUsed: string[];
  rawExtractedData: Record<string, any>;
}
