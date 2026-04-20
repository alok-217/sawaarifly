import { IsString, IsOptional, IsEnum, IsUrl } from 'class-validator'
import { ApiPropertyOptional } from '@nestjs/swagger'
import { Language } from '@prisma/client'

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Ramesh Kumar' })
  @IsOptional()
  @IsString()
  name?: string

  @ApiPropertyOptional({ example: 'https://storage.example.com/photo.jpg' })
  @IsOptional()
  @IsString()
  photo_url?: string

  @ApiPropertyOptional({ example: 'Lucknow' })
  @IsOptional()
  @IsString()
  current_city?: string

  @ApiPropertyOptional({ enum: Language })
  @IsOptional()
  @IsEnum(Language)
  language?: Language
}
