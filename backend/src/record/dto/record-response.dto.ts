import { DepartmentEnum } from '../../openai/dto/analyzed-message.dto.js';

export class RecordResponseDto {
  id: string;
  createdAt: Date;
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
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedByUserId?: string;
  approvedAt?: Date;
  approvalNotes?: string;
  sentToDepartmentAt?: Date;
  rawExtractedData: Record<string, any>;
}
