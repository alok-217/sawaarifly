import { Module } from '@nestjs/common'
import { PaymentsController } from './payments.controller'
import { PaymentsService } from './payments.service'
import { RazorpayService } from './razorpay.service'
import { PrismaService } from '../../config/prisma.service'

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, RazorpayService, PrismaService],
  exports: [PaymentsService, RazorpayService],
})
export class PaymentsModule {}
