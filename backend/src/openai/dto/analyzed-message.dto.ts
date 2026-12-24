export enum DepartmentEnum {
  SALES = 'SALES',
  FINANCE = 'FINANCE',
  RECOVERY = 'RECOVERY',
  CUSTOMER_SERVICE = 'CUSTOMER_SERVICE',
  MARKETING = 'MARKETING',
  FILE_TRANSFER = 'FILE_TRANSFER',
}

export class AnalyzedMessageDto {
  department: DepartmentEnum;
  plotId?: string;
  customerName?: string;
  phone?: string;
  amount?: number;
  actionType?: string;
  confidenceScore: number;
  needsClarification: boolean;
  clarificationQuestion?: string;
  rawExtractedData: Record<string, any>;
}
