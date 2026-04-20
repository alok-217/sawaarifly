import { IsDateString } from 'class-validator'

export class ExtendBookingDto {
  @IsDateString()
  new_end_at!: string
}
