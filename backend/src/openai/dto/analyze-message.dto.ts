import { IsString, IsNotEmpty, MinLength, MaxLength } from 'class-validator';

export class AnalyzeMessageDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(5000)
  message: string;
}
