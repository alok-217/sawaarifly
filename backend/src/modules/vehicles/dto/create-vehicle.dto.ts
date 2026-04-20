import {
  IsString,
  IsEnum,
  IsInt,
  IsNumber,
  IsBoolean,
  IsOptional,
  IsArray,
  Min,
  Max,
  ArrayMinSize,
  IsDateString,
} from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { VehicleCategory, FuelType, Transmission } from '@prisma/client'
import { Type } from 'class-transformer'

export class CreateVehicleDto {
  @ApiProperty({ enum: VehicleCategory })
  @IsEnum(VehicleCategory)
  category: VehicleCategory

  @ApiProperty({ example: 'Honda' })
  @IsString()
  brand: string

  @ApiProperty({ example: 'Activa 6G' })
  @IsString()
  model: string

  @ApiProperty({ example: 2022, minimum: 2010, maximum: 2025 })
  @IsInt()
  @Min(2010)
  @Max(2025)
  @Type(() => Number)
  year: number

  @ApiProperty({ enum: FuelType })
  @IsEnum(FuelType)
  fuel: FuelType

  @ApiProperty({ enum: Transmission })
  @IsEnum(Transmission)
  transmission: Transmission

  @ApiProperty({ example: 'UP32AB1234' })
  @IsString()
  reg_number: string

  @ApiProperty({ example: '2025-12-31', description: 'Insurance expiry date (ISO format)' })
  @IsDateString()
  insurance_expiry: string

  @ApiProperty({ example: '2025-06-30', description: 'PUC expiry date (ISO format)' })
  @IsDateString()
  puc_expiry: string

  @ApiProperty({ type: [String], minItems: 4, description: 'Minimum 4 photo URLs' })
  @IsArray()
  @ArrayMinSize(4, { message: 'At least 4 photos are required' })
  @IsString({ each: true })
  photos: string[]

  @ApiPropertyOptional({ example: 5000, description: 'Price per hour in paisa' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  price_per_hour?: number

  @ApiPropertyOptional({ example: 30000, description: 'Price per day in paisa' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  price_per_day?: number

  @ApiPropertyOptional({ example: 180000, description: 'Price per week in paisa' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  price_per_week?: number

  @ApiProperty({ example: 200000, description: 'Security deposit in paisa' })
  @IsInt()
  @Min(0)
  @Type(() => Number)
  deposit_amount: number

  @ApiProperty({ example: 26.8467, description: 'Vehicle location latitude' })
  @IsNumber()
  @Type(() => Number)
  location_lat: number

  @ApiProperty({ example: 80.9462, description: 'Vehicle location longitude' })
  @IsNumber()
  @Type(() => Number)
  location_lng: number

  @ApiProperty({ example: '226001' })
  @IsString()
  pincode: string

  @ApiProperty({ example: 'Lucknow' })
  @IsString()
  city: string

  @ApiPropertyOptional({ example: 10, default: 10 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  service_radius_km?: number

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  allows_delivery?: boolean

  @ApiPropertyOptional({ example: 'Minor scratch on left mirror' })
  @IsOptional()
  @IsString()
  vehicle_condition_notes?: string

  @ApiPropertyOptional({ type: [String], example: ['Helmet', 'USB Charger'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  features?: string[]
}
