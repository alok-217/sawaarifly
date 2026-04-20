import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator'
import { PickupMethod } from '@prisma/client'

export class CreateBookingDto {
  @IsString()
  vehicle_id!: string

  @IsDateString()
  start_at!: string

  @IsDateString()
  end_at!: string

  @IsOptional()
  @IsEnum(PickupMethod)
  pickup_method?: PickupMethod

  @IsOptional()
  @IsString()
  delivery_address?: string
}
