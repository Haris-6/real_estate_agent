export class ExtractTextResponseDto {
  extractedText: string;
  confidence: number;
  language: string;
  source: 'vision_api' | 'tesseract';
}
