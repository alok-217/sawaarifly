import { IsString, IsEnum, IsOptional } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { DocumentType } from '@prisma/client'

export class UploadDocumentDto {
  @ApiProperty({ enum: DocumentType })
  @IsEnum(DocumentType)
  type: DocumentType

  @ApiProperty({ example: 'https://storage.example.com/doc.jpg' })
  @IsString()
  file_url: string

  @ApiPropertyOptional({ description: 'OCR extracted data from document' })
  @IsOptional()
  ocr_data?: Record<string, any>
}
