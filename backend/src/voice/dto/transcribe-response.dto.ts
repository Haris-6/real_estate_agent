export class TranscribeResponseDto {
  transcript: string;
  language: string;
  duration?: number;
  confidence?: number;
}
