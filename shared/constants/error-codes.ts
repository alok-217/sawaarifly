export const ERROR_CODES = {
  // Auth
  OTP_INVALID:               'OTP_INVALID',
  OTP_EXPIRED:               'OTP_EXPIRED',
  OTP_RATE_LIMIT:            'OTP_RATE_LIMIT',

  // Users
  USER_NOT_FOUND:            'USER_NOT_FOUND',
  USER_SUSPENDED:            'USER_SUSPENDED',
  KYC_REQUIRED:              'KYC_REQUIRED',

  // Vehicles
  VEHICLE_NOT_FOUND:         'VEHICLE_NOT_FOUND',
  VEHICLE_NOT_AVAILABLE:     'VEHICLE_NOT_AVAILABLE',

  // Bookings
  BOOKING_NOT_FOUND:         'BOOKING_NOT_FOUND',
  BOOKING_CONFLICT:          'BOOKING_CONFLICT',

  // Payments
  PAYMENT_FAILED:            'PAYMENT_FAILED',
  PAYMENT_SIGNATURE_INVALID: 'PAYMENT_SIGNATURE_INVALID',

  // Generic HTTP
  UNAUTHORIZED:              'UNAUTHORIZED',
  FORBIDDEN:                 'FORBIDDEN',
  VALIDATION_ERROR:          'VALIDATION_ERROR',
  INTERNAL_ERROR:            'INTERNAL_ERROR',
} as const

export type ErrorCode = typeof ERROR_CODES[keyof typeof ERROR_CODES]
