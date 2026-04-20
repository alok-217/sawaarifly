/** Mirrors Prisma BookingStatus enum */
export type BookingStatus =
  | 'REQUESTED'
  | 'ACCEPTED'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED'

/** Mirrors Prisma PaymentStatus enum */
export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'REFUNDED'
  | 'PARTIAL_REFUND'

/** Mirrors Prisma PickupMethod enum */
export type PickupMethod = 'SELF_PICKUP' | 'HOME_DELIVERY'

/** Mirrors Prisma PaymentType enum */
export type PaymentType = 'RENT' | 'DEPOSIT' | 'REFUND' | 'PAYOUT'

/** Mirrors Prisma PaymentTxStatus enum */
export type PaymentTxStatus = 'PENDING' | 'CAPTURED' | 'FAILED' | 'REFUNDED'

/** Mirrors Prisma InspectionType enum */
export type InspectionType = 'PRE' | 'POST'

/**
 * Price breakdown — all amounts are in paisa (1 INR = 100 paisa).
 */
export interface PriceSummary {
  /** Calculated from pricing × duration */
  base_amount:      number
  /** 0 for SELF_PICKUP */
  delivery_fee:     number
  /** 5% of (base_amount + delivery_fee) */
  gst_amount:       number
  /** Held in escrow, refunded after clean return */
  deposit_amount:   number
  /** Applied coupon discount (0 if none) */
  coupon_discount:  number
  /** base_amount + delivery_fee + gst_amount + deposit_amount - coupon_discount */
  total_amount:     number
}

export interface Booking {
  id:               string
  vehicle_id:       string
  kiraydaar_id:     string
  maalik_id:        string
  start_at:         string  // ISO datetime
  end_at:           string  // ISO datetime
  pickup_method:    PickupMethod
  pickup_location?: string
  /** In paisa */
  base_amount:      number
  /** In paisa */
  delivery_fee:     number
  /** In paisa */
  gst_amount:       number
  /** In paisa */
  deposit_amount:   number
  /** In paisa */
  total_amount:     number
  coupon_code?:     string
  /** In paisa */
  coupon_discount?: number
  status:           BookingStatus
  payment_status:   PaymentStatus
  agreement_pdf_url?: string
  /** Unique 8-char alphanumeric code printed on QR */
  booking_code:     string
  created_at:       string  // ISO datetime
  accepted_at?:     string
  started_at?:      string
  completed_at?:    string
  cancellation_reason?: string
}

export interface BookingCreateParams {
  vehicle_id:       string
  /** ISO datetime */
  start_at:         string
  /** ISO datetime */
  end_at:           string
  pickup_method:    PickupMethod
  pickup_location?: string
  coupon_code?:     string
}

export interface Inspection {
  id:                      string
  booking_id:              string
  type:                    InspectionType
  photos:                  string[]
  odometer_reading?:       number
  notes?:                  string
  signed_by_maalik_at?:    string  // ISO datetime
  signed_by_kiraydaar_at?: string  // ISO datetime
}

export interface Payment {
  id:                   string
  booking_id:           string
  type:                 PaymentType
  /** In paisa */
  amount:               number
  razorpay_order_id?:   string
  razorpay_payment_id?: string
  status:               PaymentTxStatus
  created_at:           string  // ISO datetime
}

export interface Review {
  id:          string
  booking_id:  string
  reviewer_id: string
  reviewee_id: string
  role:        'KIRAYDAAR_RATED_MAALIK' | 'MAALIK_RATED_KIRAYDAAR'
  /** 1–5 */
  rating:      number
  text?:       string
  photos:      string[]
  flagged:     boolean
}
