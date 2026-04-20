/**
 * SawaariFy API endpoint constants.
 * All paths are relative to the backend base URL (e.g. https://api.sawaarifly.com/v1).
 */

// ─── Auth ────────────────────────────────────────────────────────────────────
export const AUTH = {
  SEND_OTP:    '/auth/otp',
  VERIFY_OTP:  '/auth/verify',
  REFRESH:     '/auth/refresh',
  LOGOUT:      '/auth/logout',
} as const

// ─── Users ───────────────────────────────────────────────────────────────────
export const USERS = {
  ME:              '/users/me',
  UPDATE_PROFILE:  '/users/me',
  UPLOAD_PHOTO:    '/users/me/photo',
  KYC_STATUS:      '/users/me/kyc',
  DOCUMENTS:       '/users/me/documents',
  DOCUMENT_UPLOAD: '/users/me/documents/:type',
  TRUST_SCORE:     '/users/:id/trust-score',
  PUBLIC_PROFILE:  '/users/:id',
} as const

// ─── Vehicles ────────────────────────────────────────────────────────────────
export const VEHICLES = {
  SEARCH:           '/vehicles/search',
  LIST:             '/vehicles',
  CREATE:           '/vehicles',
  DETAIL:           '/vehicles/:id',
  UPDATE:           '/vehicles/:id',
  DELETE:           '/vehicles/:id',
  UPLOAD_PHOTOS:    '/vehicles/:id/photos',
  AVAILABILITY:     '/vehicles/:id/availability',
  SET_AVAILABILITY: '/vehicles/:id/availability',
  MY_VEHICLES:      '/vehicles/mine',
  WISHLIST:         '/vehicles/wishlist',
  WISHLIST_ADD:     '/vehicles/:id/wishlist',
  WISHLIST_REMOVE:  '/vehicles/:id/wishlist',
} as const

// ─── Bookings ────────────────────────────────────────────────────────────────
export const BOOKINGS = {
  CREATE:         '/bookings',
  LIST:           '/bookings',
  DETAIL:         '/bookings/:id',
  ACCEPT:         '/bookings/:id/accept',
  REJECT:         '/bookings/:id/reject',
  CANCEL:         '/bookings/:id/cancel',
  MARK_ACTIVE:    '/bookings/:id/activate',
  COMPLETE:       '/bookings/:id/complete',
  EXTEND:         '/bookings/:id/extend',
  AGREEMENT_PDF:  '/bookings/:id/agreement',
  QR_CODE:        '/bookings/:id/qr',
  INSPECTIONS:    '/bookings/:id/inspections',
  PRICE_PREVIEW:  '/bookings/price-preview',
} as const

// ─── Payments ────────────────────────────────────────────────────────────────
export const PAYMENTS = {
  CREATE_ORDER:       '/payments/order',
  VERIFY:             '/payments/verify',
  WEBHOOK:            '/payments/webhook',
  REFUND:             '/payments/:id/refund',
  BOOKING_PAYMENTS:   '/payments/booking/:bookingId',
  PAYOUT_LIST:        '/payments/payouts',
  PAYOUT_BANK_SETUP:  '/payments/bank',
} as const

// ─── Reviews ─────────────────────────────────────────────────────────────────
export const REVIEWS = {
  CREATE:          '/reviews',
  BOOKING_REVIEWS: '/reviews/booking/:bookingId',
  USER_REVIEWS:    '/reviews/user/:userId',
  FLAG:            '/reviews/:id/flag',
} as const

// ─── Chat ─────────────────────────────────────────────────────────────────────
export const CHAT = {
  MESSAGES:      '/chat/:bookingId/messages',
  SEND:          '/chat/:bookingId/messages',
  MARK_READ:     '/chat/:bookingId/read',
} as const

// ─── Notifications ───────────────────────────────────────────────────────────
export const NOTIFICATIONS = {
  LIST:           '/notifications',
  MARK_READ:      '/notifications/:id/read',
  MARK_ALL_READ:  '/notifications/read-all',
  REGISTER_TOKEN: '/notifications/token',
} as const

// ─── Regions ─────────────────────────────────────────────────────────────────
export const REGIONS = {
  LIST:    '/regions',
  DETAIL:  '/regions/:id',
  SEARCH:  '/regions/search',
} as const

// ─── Admin ───────────────────────────────────────────────────────────────────
export const ADMIN = {
  // Users
  USERS_LIST:         '/admin/users',
  USER_DETAIL:        '/admin/users/:id',
  USER_SUSPEND:       '/admin/users/:id/suspend',
  USER_RESTORE:       '/admin/users/:id/restore',
  KYC_APPROVE:        '/admin/users/:id/kyc/approve',
  KYC_REJECT:         '/admin/users/:id/kyc/reject',

  // Vehicles
  VEHICLES_LIST:      '/admin/vehicles',
  VEHICLE_APPROVE:    '/admin/vehicles/:id/approve',
  VEHICLE_REJECT:     '/admin/vehicles/:id/reject',
  VEHICLE_SUSPEND:    '/admin/vehicles/:id/suspend',

  // Bookings
  BOOKINGS_LIST:      '/admin/bookings',
  BOOKING_DETAIL:     '/admin/bookings/:id',
  BOOKING_REFUND:     '/admin/bookings/:id/refund',

  // Revenue
  REVENUE_SUMMARY:    '/admin/revenue',
  COMMISSION_CONFIG:  '/admin/config/commission',

  // Regions
  REGIONS_LIST:       '/admin/regions',
  REGION_CREATE:      '/admin/regions',
  REGION_UPDATE:      '/admin/regions/:id',
  REGION_TOGGLE:      '/admin/regions/:id/toggle',

  // Reviews
  REVIEWS_LIST:       '/admin/reviews',
  REVIEW_UNFLAG:      '/admin/reviews/:id/unflag',
  REVIEW_DELETE:      '/admin/reviews/:id',

  // Coupons
  COUPONS_LIST:       '/admin/coupons',
  COUPON_CREATE:      '/admin/coupons',
  COUPON_UPDATE:      '/admin/coupons/:id',
  COUPON_DELETE:      '/admin/coupons/:id',
} as const
