import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as crypto from 'crypto'

// Razorpay SDK is CommonJS
// eslint-disable-next-line @typescript-eslint/no-var-requires
const Razorpay = require('razorpay')

@Injectable()
export class RazorpayService {
  private readonly logger = new Logger(RazorpayService.name)
  private readonly client: any
  private readonly keySecret: string

  constructor(private readonly config: ConfigService) {
    const keyId = this.config.get<string>('RAZORPAY_KEY_ID') || ''
    this.keySecret = this.config.get<string>('RAZORPAY_KEY_SECRET') || ''
    this.client = new Razorpay({ key_id: keyId, key_secret: this.keySecret })
  }

  async createOrder(params: { amount: number; currency?: string; receipt: string; notes?: Record<string, string> }) {
    // amount must be in paise
    return this.client.orders.create({
      amount: Math.round(params.amount * 100),
      currency: params.currency || 'INR',
      receipt: params.receipt,
      notes: params.notes,
    })
  }

  verifySignature(params: { order_id: string; payment_id: string; signature: string }): boolean {
    const hmac = crypto.createHmac('sha256', this.keySecret)
    hmac.update(`${params.order_id}|${params.payment_id}`)
    const expected = hmac.digest('hex')
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(params.signature))
  }

  async refund(paymentId: string, amount?: number) {
    const payload: any = {}
    if (amount !== undefined) payload.amount = Math.round(amount * 100)
    return this.client.payments.refund(paymentId, payload)
  }
}
