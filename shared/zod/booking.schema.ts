import { z } from 'zod'

export const CreateBookingSchema = z.object({
  vehicle_id:       z.string().cuid('Invalid vehicle ID'),
  /** ISO 8601 datetime string */
  start_at:         z.string().datetime({ message: 'start_at must be ISO 8601' }),
  /** ISO 8601 datetime string */
  end_at:           z.string().datetime({ message: 'end_at must be ISO 8601' }),
  pickup_method:    z.enum(['SELF_PICKUP', 'HOME_DELIVERY']),
  pickup_location:  z.string().max(255).optional(),
  coupon_code:      z.string().max(50).optional(),
}).refine(
  (data) => new Date(data.end_at) > new Date(data.start_at),
  { message: 'end_at must be after start_at', path: ['end_at'] },
)

export const ExtendBookingSchema = z.object({
  new_end_at: z.string().datetime({ message: 'new_end_at must be ISO 8601' }),
})

export const CancelBookingSchema = z.object({
  reason: z.string().max(500).optional(),
})

export const PricePreviewSchema = z.object({
  vehicle_id:      z.string().cuid('Invalid vehicle ID'),
  start_at:        z.string().datetime(),
  end_at:          z.string().datetime(),
  pickup_method:   z.enum(['SELF_PICKUP', 'HOME_DELIVERY']),
  coupon_code:     z.string().max(50).optional(),
})

export type CreateBookingInput  = z.infer<typeof CreateBookingSchema>
export type ExtendBookingInput  = z.infer<typeof ExtendBookingSchema>
export type CancelBookingInput  = z.infer<typeof CancelBookingSchema>
export type PricePreviewInput   = z.infer<typeof PricePreviewSchema>
