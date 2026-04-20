import { IsString, IsEnum, IsOptional, MinLength, MaxLength } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { PrimaryRole, Language } from '@prisma/client'

export class RegisterDto {
  @ApiProperty({ example: 'Ramesh Kumar', minLength: 2, maxLength: 100 })
  @IsString()
  @MinLength(2, { message: 'Name must be at least 2 characters' })
  @MaxLength(100, { message: 'Name must not exceed 100 characters' })
  name: string

  @ApiProperty({ enum: PrimaryRole, example: PrimaryRole.KIRAYDAAR })
  @IsEnum(PrimaryRole, { message: 'primary_role must be MAALIK, KIRAYDAAR, or BOTH' })
  primary_role: PrimaryRole

  @ApiPropertyOptional({ enum: Language, default: Language.HNG })
  @IsOptional()
  @IsEnum(Language)
  language?: Language

  @ApiPropertyOptional({ example: 'Lucknow' })
  @IsOptional()
  @IsString()
  current_city?: string

  @ApiProperty({ description: 'Temporary token received from /auth/verify' })
  @IsString()
  temp_token: string
}
