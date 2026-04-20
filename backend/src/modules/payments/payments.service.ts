import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { PrismaService } from '../../config/prisma.service'
import { RazorpayService } from './razorpay.service'
import { CreateOrderDto } from './dto/create-order.dto'
import { VerifyPaymentDto } from './dto/verify-payment.dto'
import { PaymentStatus, PaymentTxStatus, PaymentType } from '@prisma/client'

@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly razorpay: RazorpayService,
  ) {}

  async createOrder(userId: string, dto: CreateOrderDto) {
    const booking = await this.prisma.booking.findUnique({ where: { id: dto.booking_id } })
    if (!booking) throw new NotFoundException('Booking not found')
    if (booking.kiraydaar_id !== userId) {
      throw new ForbiddenException('Only the renter can pay')
    }

    let amount: number
    switch (dto.type) {
      case PaymentType.RENT:
        amount = Number(booking.base_amount) + Number(booking.delivery_fee) + Number(booking.gst_amount)
        break
      case PaymentType.DEPOSIT:
        amount = Number(booking.deposit_amount)
        break
      default:
        throw new HttpException(
          { success: false, error: 'Invalid payment type', code: 'INVALID_PAYMENT_TYPE' },
          HttpStatus.BAD_REQUEST,
        )
    }

    const payment = await this.prisma.payment.create({
      data: {
        booking_id: booking.id,
        type: dto.type,
        amount,
        status: PaymentTxStatus.PENDING,
      },
    })

    const order = await this.razorpay.createOrder({
      amount,
      receipt: payment.id,
      notes: { booking_id: booking.id, type: dto.type },
    })

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { razorpay_order_id: order.id },
    })

    return {
      payment_id: payment.id,
      razorpay_order_id: order.id,
      amount,
      currency: 'INR',
      key_id: process.env.RAZORPAY_KEY_ID,
    }
  }

  async verifyPayment(userId: string, dto: VerifyPaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: dto.payment_record_id },
      include: { booking: true },
    })
    if (!payment) throw new NotFoundException('Payment record not found')
    if (payment.booking.kiraydaar_id !== userId) {
      throw new ForbiddenException('Not your payment')
    }

    const valid = this.razorpay.verifySignature({
      order_id: dto.razorpay_order_id,
      payment_id: dto.razorpay_payment_id,
      signature: dto.razorpay_signature,
    })
    if (!valid) {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentTxStatus.FAILED },
      })
      throw new HttpException(
        { success: false, error: 'Invalid payment signature', code: 'INVALID_SIGNATURE' },
        HttpStatus.BAD_REQUEST,
      )
    }

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        razorpay_payment_id: dto.razorpay_payment_id,
        status: PaymentTxStatus.CAPTURED,
      },
    })

    // If both RENT and DEPOSIT captured for this booking → mark booking PAID
    const allPayments = await this.prisma.payment.findMany({
      where: { booking_id: payment.booking_id, status: PaymentTxStatus.CAPTURED },
    })
    const hasRent = allPayments.some((p) => p.type === PaymentType.RENT)
    const hasDeposit = allPayments.some((p) => p.type === PaymentType.DEPOSIT)
    if (hasRent && hasDeposit) {
      await this.prisma.booking.update({
        where: { id: payment.booking_id },
        data: { payment_status: PaymentStatus.PAID },
      })
    }

    return { success: true, payment_id: payment.id }
  }

  async refund(paymentId: string, amount?: number) {
    const payment = await this.prisma.payment.findUnique({ where: { id: paymentId } })
    if (!payment) throw new NotFoundException('Payment not found')
    if (!payment.razorpay_payment_id) {
      throw new HttpException(
        { success: false, error: 'Not refundable — no Razorpay payment ID', code: 'NOT_REFUNDABLE' },
        HttpStatus.BAD_REQUEST,
      )
    }

    const refund = await this.razorpay.refund(payment.razorpay_payment_id, amount)

    await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: PaymentTxStatus.REFUNDED },
    })

    return { success: true, refund_id: refund.id }
  }

  async listForBooking(bookingId: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } })
    if (!booking) throw new NotFoundException('Booking not found')
    if (booking.kiraydaar_id !== userId && booking.maalik_id !== userId) {
      throw new ForbiddenException('Not your booking')
    }
    return this.prisma.payment.findMany({
      where: { booking_id: bookingId },
      orderBy: { created_at: 'desc' },
    })
  }
}
