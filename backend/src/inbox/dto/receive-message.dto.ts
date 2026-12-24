import { IsString, IsNotEmpty, MinLength, MaxLength, Matches } from 'class-validator';

export class ReceiveMessageDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(5000)
  message: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^[\d\-\+\s]+$/, { message: 'Phone number must contain only digits, hyphens, plus signs, and spaces' })
  @MinLength(10)
  @MaxLength(20)
  senderPhone: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(255)
  senderName: string;
}

export class ReceiveVoiceDto {
  // File will be handled via @UseInterceptors(FileInterceptor('audio'))
  // This DTO is for form metadata if needed
}

export class ReceiveImageDto {
  // File will be handled via @UseInterceptors(FileInterceptor('image'))
  // This DTO is for form metadata if needed
}
