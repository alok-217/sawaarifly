import { IsDateString, IsOptional, IsString, IsBoolean } from 'class-validator'

export class QuoteBookingDto {
  @IsString()
  vehicle_id!: string

  @IsDateString()
  start_at!: string

  @IsDateString()
  end_at!: string

  @IsOptional()
  @IsBoolean()
  with_delivery?: boolean
}
