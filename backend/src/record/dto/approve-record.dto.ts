import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

export class ApproveRecordDto {
  @IsString()
  @IsNotEmpty()
  approvedByUserId: string;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  approvalNotes?: string;
}
