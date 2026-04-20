import { Injectable } from '@nestjs/common'

export interface PricingBreakdown {
  hours: number
  days: number
  weeks: number
  base_amount: number
  delivery_fee: number
  gst_amount: number
  deposit_amount: number
  total_amount: number
  platform_fee: number
  payout_amount: number
}

@Injectable()
export class PricingService {
  // GST in India for vehicle rental: 18%
  private readonly GST_RATE = 0.18
  // Platform commission: 10%
  private readonly COMMISSION_RATE = 0.1
  private readonly DELIVERY_FEE = 50

  /**
   * Calculate price breakdown for a booking.
   * Uses best-of strategy: picks the cheapest combination of week/day/hour rates.
   * All amounts in rupees (Decimal-compatible).
   */
  calculate(params: {
    start_at: Date
    end_at: Date
    price_per_hour: number
    price_per_day: number
    price_per_week: number
    deposit_amount: number
    with_delivery?: boolean
  }): PricingBreakdown {
    const diffMs = params.end_at.getTime() - params.start_at.getTime()
    const totalHours = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60)))

    // Best-of pricing: break hours into weeks+days+hours greedily picking cheapest tier
    let remaining = totalHours
    const weeks = params.price_per_week > 0 ? Math.floor(remaining / (24 * 7)) : 0
    remaining -= weeks * 24 * 7
    const days = params.price_per_day > 0 ? Math.floor(remaining / 24) : 0
    remaining -= days * 24
    const hours = remaining

    let base =
      weeks * Number(params.price_per_week) +
      days * Number(params.price_per_day) +
      hours * Number(params.price_per_hour)

    // If daily-rate total would be cheaper than hourly fallback, snap up
    const daysOnly = Math.ceil(totalHours / 24)
    const dailyTotal = daysOnly * Number(params.price_per_day)
    if (params.price_per_day > 0 && dailyTotal < base) {
      base = dailyTotal
    }

    const delivery_fee = params.with_delivery ? this.DELIVERY_FEE : 0
    const subtotal = base + delivery_fee
    const gst_amount = Math.round(subtotal * this.GST_RATE * 100) / 100
    const deposit_amount = Number(params.deposit_amount)
    const total_amount = subtotal + gst_amount + deposit_amount

    const platform_fee = Math.round(base * this.COMMISSION_RATE * 100) / 100
    const payout_amount = base - platform_fee

    return {
      hours: totalHours,
      days: Math.ceil(totalHours / 24),
      weeks,
      base_amount: base,
      delivery_fee,
      gst_amount,
      deposit_amount,
      total_amount,
      platform_fee,
      payout_amount,
    }
  }
}
