import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common'
import { PaymentsService } from './payments.service'
import { CreateOrderDto } from './dto/create-order.dto'
import { VerifyPaymentDto } from './dto/verify-payment.dto'
import { JwtAuthGuard } from '../common/guards/jwt.guard'
import { AdminGuard } from '../common/guards/admin.guard'
import { CurrentUser } from '../common/decorators/user.decorator'

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('order')
  async createOrder(@CurrentUser('sub') userId: string, @Body() dto: CreateOrderDto) {
    return this.paymentsService.createOrder(userId, dto)
  }

  @Post('verify')
  async verify(@CurrentUser('sub') userId: string, @Body() dto: VerifyPaymentDto) {
    return this.paymentsService.verifyPayment(userId, dto)
  }

  @Get('booking/:id')
  async listForBooking(@Param('id') bookingId: string, @CurrentUser('sub') userId: string) {
    return this.paymentsService.listForBooking(bookingId, userId)
  }

  @UseGuards(AdminGuard)
  @Post(':id/refund')
  async refund(@Param('id') paymentId: string, @Body('amount') amount?: number) {
    return this.paymentsService.refund(paymentId, amount)
  }
}
