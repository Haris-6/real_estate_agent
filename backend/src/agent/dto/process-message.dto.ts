import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class ProcessMessageDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(5000)
  message: string;

  @IsString()
  senderPhone?: string;

  @IsString()
  senderName?: string;
}
