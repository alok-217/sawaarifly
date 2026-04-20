import { IsEnum, IsString } from 'class-validator'
import { PaymentType } from '@prisma/client'

export class CreateOrderDto {
  @IsString()
  booking_id!: string

  @IsEnum(PaymentType)
  type!: PaymentType
}
