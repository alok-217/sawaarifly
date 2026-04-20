import { IsNumber, IsOptional, IsEnum, IsInt, IsString, Min, Max } from 'class-validator'
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { VehicleCategory, FuelType, Transmission } from '@prisma/client'
import { Type } from 'class-transformer'

export type SortBy = 'nearest' | 'cheapest' | 'top_rated' | 'most_booked'

export class SearchVehicleDto {
  @ApiProperty({ example: 26.8467, description: 'Search center latitude' })
  @IsNumber()
  @Type(() => Number)
  lat: number

  @ApiProperty({ example: 80.9462, description: 'Search center longitude' })
  @IsNumber()
  @Type(() => Number)
  lng: number

  @ApiPropertyOptional({ example: 10, default: 10 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  radius_km?: number

  @ApiPropertyOptional({ enum: VehicleCategory })
  @IsOptional()
  @IsEnum(VehicleCategory)
  category?: VehicleCategory

  @ApiPropertyOptional({ example: 'Honda' })
  @IsOptional()
  @IsString()
  brand?: string

  @ApiPropertyOptional({ example: 1000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  min_price?: number

  @ApiPropertyOptional({ example: 100000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  max_price?: number

  @ApiPropertyOptional({ enum: FuelType })
  @IsOptional()
  @IsEnum(FuelType)
  fuel?: FuelType

  @ApiPropertyOptional({ enum: Transmission })
  @IsOptional()
  @IsEnum(Transmission)
  transmission?: Transmission

  @ApiPropertyOptional({ enum: ['nearest', 'cheapest', 'top_rated', 'most_booked'] })
  @IsOptional()
  @IsString()
  sort_by?: SortBy

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  page?: number

  @ApiPropertyOptional({ default: 20, maximum: 50 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(50)
  @Type(() => Number)
  limit?: number
}
