/**
 * SawaariFy API client (Axios-based)
 * All API calls are typed. Auth interceptors handle token refresh & 401.
 */
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse } from 'axios'
import { router } from 'expo-router'
import { getAccessToken, getRefreshToken, saveTokens, clearTokens, clearUser } from './storage'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  errors?: string[]
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}

// Auth
export interface OtpResponse { sessionId: string }
export interface VerifyOtpResponse {
  requiresRegistration: boolean
  accessToken?: string
  refreshToken?: string
  user?: UserProfile
}
export interface AuthTokens { accessToken: string; refreshToken: string }
export interface UserProfile {
  id: string
  name: string
  phone: string
  email?: string
  photo?: string
  role: 'kiraydaar' | 'maalik' | 'both'
  kyc_status: 'pending' | 'verified' | 'rejected'
  trust_score: number
  created_at: string
}

// Vehicles
export interface Vehicle {
  id: string
  brand: string
  model: string
  year: number
  category: 'scooty' | 'bike' | 'car' | 'auto' | 'ev' | 'premium'
  fuel: 'petrol' | 'diesel' | 'electric' | 'cng'
  transmission: 'manual' | 'automatic'
  photos: string[]
  price_per_hour: number
  price_per_day: number
  price_per_week?: number
  deposit_amount: number
  rating: number
  review_count: number
  city: string
  area: string
  distance_km?: number
  status: 'active' | 'paused' | 'pending' | 'rejected'
  allows_delivery: boolean
  service_radius_km: number
  mileage?: number
  seating?: number
  reg_number: string
  insurance_expiry: string
  puc_expiry: string
  condition_notes?: string
  maalik: {
    id: string
    name: string
    photo?: string
    rating: number
    response_time_min: number
    total_bookings: number
  }
}

export interface VehicleSearchParams {
  city?: string
  lat?: number
  lng?: number
  category?: string
  fuel?: string
  min_price?: number
  max_price?: number
  sort?: 'nearest' | 'cheapest' | 'top_rated' | 'most_booked'
  page?: number
  limit?: number
  radius_km?: number
}

// Bookings
export interface Booking {
  id: string
  booking_code: string
  vehicle: Vehicle
  kiraydaar: UserProfile
  maalik: UserProfile
  status: 'REQUESTED' | 'ACCEPTED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'REJECTED'
  start_time: string
  end_time: string
  pickup_type: 'self' | 'delivery'
  delivery_address?: string
  base_amount: number
  delivery_fee: number
  gst_amount: number
  deposit_amount: number
  coupon_discount: number
  total_amount: number
  payment_status: 'pending' | 'paid' | 'refunded'
  created_at: string
}

export interface PriceCalculationResult {
  base_amount: number
  delivery_fee: number
  gst_amount: number
  deposit_amount: number
  coupon_discount: number
  total_amount: number
  duration_hours: number
}

// Reviews
export interface Review {
  id: string
  reviewer: UserProfile
  rating: number
  text: string
  photos?: string[]
  created_at: string
}

// Notifications
export interface Notification {
  id: string
  type: 'booking' | 'payment' | 'review' | 'system'
  title: string
  body: string
  read: boolean
  deep_link?: string
  created_at: string
}

// Chat
export interface ChatMessage {
  id: string
  booking_id: string
  sender_id: string
  text?: string
  photo_url?: string
  read: boolean
  created_at: string
}

// Regions
export interface City {
  id: string
  name: string
  state: string
  active: boolean
}

export interface Area {
  id: string
  name: string
  city_id: string
}

// Inspections
export interface Inspection {
  id: string
  booking_id: string
  type: 'pre' | 'post'
  photos: string[]
  odometer_reading: number
  fuel_level: 'empty' | 'quarter' | 'half' | 'three_quarter' | 'full'
  condition_notes: string
  damage_reported: boolean
  damage_description?: string
  damage_photos?: string[]
  signed_at?: string
}

// Documents
export interface Document {
  id: string
  type: 'aadhaar' | 'pan' | 'dl' | 'selfie'
  status: 'pending' | 'verified' | 'rejected'
  url: string
  uploaded_at: string
}

// ─── Client setup ─────────────────────────────────────────────────────────────

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000'

const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach Bearer token
client.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Response interceptor — unwrap data, handle 401
client.interceptors.response.use(
  (response: AxiosResponse<ApiResponse<unknown>>) => {
    // Return the `data` field of the ApiResponse wrapper
    return { ...response, data: response.data.data }
  },
  async (error) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      try {
        const refresh = await getRefreshToken()
        if (!refresh) throw new Error('No refresh token')

        const res = await axios.post<ApiResponse<AuthTokens>>(
          `${BASE_URL}/auth/refresh`,
          { refreshToken: refresh },
        )
        const { accessToken, refreshToken } = res.data.data
        await saveTokens(accessToken, refreshToken)
        originalRequest.headers.Authorization = `Bearer ${accessToken}`
        return client(originalRequest)
      } catch {
        await clearTokens()
        await clearUser()
        router.replace('/(auth)/phone')
        return Promise.reject(error)
      }
    }
    return Promise.reject(error)
  },
)

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const auth = {
  sendOtp: (phone: string) =>
    client.post<unknown, OtpResponse>('/auth/send-otp', { phone }),

  verifyOtp: (phone: string, otp: string, sessionId: string) =>
    client.post<unknown, VerifyOtpResponse>('/auth/verify-otp', { phone, otp, sessionId }),

  register: (data: {
    name: string
    phone: string
    email?: string
    photo?: string
    address?: string
    role: 'kiraydaar' | 'maalik' | 'both'
    sessionId: string
  }) => client.post<unknown, AuthTokens & { user: UserProfile }>('/auth/register', data),

  refreshTokens: (refreshToken: string) =>
    client.post<unknown, AuthTokens>('/auth/refresh', { refreshToken }),

  getMe: () => client.get<unknown, UserProfile>('/auth/me'),
}

// ─── Vehicles ─────────────────────────────────────────────────────────────────

export const vehicles = {
  search: (params: VehicleSearchParams) =>
    client.get<unknown, PaginatedResponse<Vehicle>>('/vehicles/search', { params }),

  getById: (id: string) =>
    client.get<unknown, Vehicle>(`/vehicles/${id}`),

  create: (data: Partial<Vehicle>) =>
    client.post<unknown, Vehicle>('/vehicles', data),

  update: (id: string, data: Partial<Vehicle>) =>
    client.patch<unknown, Vehicle>(`/vehicles/${id}`, data),

  delete: (id: string) =>
    client.delete<unknown, void>(`/vehicles/${id}`),

  getMyVehicles: (params?: { status?: string; page?: number }) =>
    client.get<unknown, PaginatedResponse<Vehicle>>('/vehicles/my', { params }),

  updateStatus: (id: string, status: 'active' | 'paused') =>
    client.patch<unknown, Vehicle>(`/vehicles/${id}/status`, { status }),
}

// ─── Bookings ─────────────────────────────────────────────────────────────────

export const bookings = {
  calculatePrice: (params: {
    vehicle_id: string
    start_time: string
    end_time: string
    pickup_type: 'self' | 'delivery'
    coupon_code?: string
  }) => client.post<unknown, PriceCalculationResult>('/bookings/calculate-price', params),

  create: (data: {
    vehicle_id: string
    start_time: string
    end_time: string
    pickup_type: 'self' | 'delivery'
    delivery_address?: string
    coupon_code?: string
    payment_method: string
  }) => client.post<unknown, Booking>('/bookings', data),

  getMyBookings: (params?: { status?: string; role?: 'kiraydaar' | 'maalik'; page?: number }) =>
    client.get<unknown, PaginatedResponse<Booking>>('/bookings/my', { params }),

  getById: (id: string) =>
    client.get<unknown, Booking>(`/bookings/${id}`),

  accept: (id: string) =>
    client.patch<unknown, Booking>(`/bookings/${id}/accept`),

  reject: (id: string, reason?: string) =>
    client.patch<unknown, Booking>(`/bookings/${id}/reject`, { reason }),

  start: (id: string) =>
    client.patch<unknown, Booking>(`/bookings/${id}/start`),

  complete: (id: string) =>
    client.patch<unknown, Booking>(`/bookings/${id}/complete`),

  cancel: (id: string, reason?: string) =>
    client.patch<unknown, Booking>(`/bookings/${id}/cancel`, { reason }),

  extend: (id: string, new_end_time: string) =>
    client.patch<unknown, Booking>(`/bookings/${id}/extend`, { new_end_time }),
}

// ─── Payments ─────────────────────────────────────────────────────────────────

export const payments = {
  createOrder: (booking_id: string) =>
    client.post<unknown, { order_id: string; amount: number; currency: string; key: string }>(
      '/payments/create-order',
      { booking_id },
    ),

  verify: (data: {
    booking_id: string
    razorpay_order_id: string
    razorpay_payment_id: string
    razorpay_signature: string
  }) => client.post<unknown, { success: boolean }>('/payments/verify', data),
}

// ─── Reviews ─────────────────────────────────────────────────────────────────

export const reviews = {
  create: (data: {
    booking_id: string
    rated_user_id: string
    rating: number
    text: string
    photos?: string[]
  }) => client.post<unknown, Review>('/reviews', data),

  forUser: (userId: string, params?: { page?: number }) =>
    client.get<unknown, PaginatedResponse<Review>>(`/reviews/user/${userId}`, { params }),

  forVehicle: (vehicleId: string, params?: { page?: number }) =>
    client.get<unknown, PaginatedResponse<Review>>(`/reviews/vehicle/${vehicleId}`, { params }),
}

// ─── Notifications ────────────────────────────────────────────────────────────

export const notifications = {
  getAll: (params?: { page?: number }) =>
    client.get<unknown, PaginatedResponse<Notification>>('/notifications', { params }),

  markRead: (id: string) =>
    client.patch<unknown, void>(`/notifications/${id}/read`),

  markAllRead: () =>
    client.patch<unknown, void>('/notifications/read-all'),
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export const chat = {
  getMessages: (bookingId: string, params?: { before?: string; limit?: number }) =>
    client.get<unknown, ChatMessage[]>(`/chat/${bookingId}/messages`, { params }),

  sendMessage: (bookingId: string, data: { text?: string; photo_url?: string }) =>
    client.post<unknown, ChatMessage>(`/chat/${bookingId}/messages`, data),

  markRead: (bookingId: string) =>
    client.patch<unknown, void>(`/chat/${bookingId}/read`),
}

// ─── Regions ─────────────────────────────────────────────────────────────────

export const regions = {
  getActiveCities: () =>
    client.get<unknown, City[]>('/regions/cities'),

  getAreasByCity: (cityId: string) =>
    client.get<unknown, Area[]>(`/regions/cities/${cityId}/areas`),
}

// ─── Inspections ──────────────────────────────────────────────────────────────

export const inspections = {
  create: (data: Omit<Inspection, 'id' | 'signed_at'>) =>
    client.post<unknown, Inspection>('/inspections', data),

  sign: (id: string) =>
    client.patch<unknown, Inspection>(`/inspections/${id}/sign`),
}

// ─── Users ────────────────────────────────────────────────────────────────────

export const users = {
  getProfile: (userId?: string) =>
    client.get<unknown, UserProfile>(userId ? `/users/${userId}` : '/users/me'),

  updateProfile: (data: Partial<Pick<UserProfile, 'name' | 'email' | 'photo'>>) =>
    client.patch<unknown, UserProfile>('/users/me', data),

  uploadDocument: (type: Document['type'], formData: FormData) =>
    client.post<unknown, Document>(`/users/documents/${type}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getDocuments: () =>
    client.get<unknown, Document[]>('/users/documents'),
}

export default client
