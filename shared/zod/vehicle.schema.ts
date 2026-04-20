import { z } from 'zod'

const currentYear = new Date().getFullYear()

export const CreateVehicleSchema = z.object({
  category:         z.enum(['SCOOTY', 'MOTORCYCLE', 'CAR', 'AUTO', 'ERICKSHAW', 'BICYCLE']),
  brand:            z.string().min(1, 'Brand is required').max(50),
  model:            z.string().min(1, 'Model is required').max(100),
  year:             z.number()
                      .int()
                      .min(2010, 'Year must be 2010 or later')
                      .max(currentYear + 1, `Year cannot exceed ${currentYear + 1}`),
  fuel:             z.enum(['PETROL', 'DIESEL', 'ELECTRIC', 'CNG']),
  transmission:     z.enum(['MANUAL', 'AUTOMATIC']),
  reg_number:       z
                      .string()
                      .min(5, 'Invalid registration number')
                      .max(20)
                      .toUpperCase(),
  /** ISO date string (YYYY-MM-DD) */
  insurance_expiry: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  /** ISO date string (YYYY-MM-DD) */
  puc_expiry:       z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD format'),
  photos:           z.array(z.string().url()).min(4, 'At least 4 photos required'),
  /** In paisa — optional but at least one of hour/day must be provided */
  price_per_hour?:  z.number().int().positive().optional(),
  /** In paisa — optional but at least one of hour/day must be provided */
  price_per_day?:   z.number().int().positive().optional(),
  /** In paisa — optional */
  price_per_week?:  z.number().int().positive().optional(),
  /** In paisa — required */
  deposit_amount:   z.number().int().positive('Deposit amount is required'),
  /** Decimal degrees */
  lat:              z.number().min(-90).max(90),
  /** Decimal degrees */
  lng:              z.number().min(-180).max(180),
  pincode:          z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
  city:             z.string().min(1).max(50),
  allows_delivery:  z.boolean(),
  service_radius_km: z.number().int().min(1).max(50).default(10),
}).refine(
  (data) => data.price_per_hour !== undefined || data.price_per_day !== undefined,
  { message: 'At least one of price_per_hour or price_per_day is required' },
)

export const UpdateVehicleSchema = CreateVehicleSchema.partial().omit({
  reg_number: true,
})

export type CreateVehicleInput = z.infer<typeof CreateVehicleSchema>
export type UpdateVehicleInput = z.infer<typeof UpdateVehicleSchema>
