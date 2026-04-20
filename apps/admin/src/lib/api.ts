import axios, { AxiosInstance, AxiosResponse } from 'axios';
import Cookies from 'js-cookie';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = Cookies.get('admin_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    if (error.response?.status === 401) {
      Cookies.remove('admin_token');
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ── Types ──

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  city?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface User {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  role: string;
  city: string;
  kycStatus: string;
  trustScore: number;
  createdAt: string;
  isSuspended: boolean;
  profilePhoto: string | null;
}

export interface KycDocument {
  id: number;
  type: string;
  fileUrl: string;
  status: string;
  rejectionReason: string | null;
  uploadedAt: string;
}

export interface Vehicle {
  id: number;
  brand: string;
  model: string;
  category: string;
  pricePerDay: number;
  city: string;
  status: string;
  createdAt: string;
  maalik: { id: number; name: string; phone: string };
  photos: string[];
  description: string;
  year: number;
  fuelType: string;
  transmission: string;
}

export interface Booking {
  id: number;
  bookingCode: string;
  vehicle: { id: number; brand: string; model: string };
  kiraydaar: { id: number; name: string; phone: string };
  maalik: { id: number; name: string; phone: string };
  status: string;
  totalAmountPaisa: number;
  startDate: string;
  endDate: string;
  city: string;
  createdAt: string;
  disputeReason: string | null;
  preInspectionPhotos: string[];
  postInspectionPhotos: string[];
}

export interface Analytics {
  totalGmvPaisa: number;
  totalBookings: number;
  avgBookingValuePaisa: number;
  newUsers: number;
  activeMaaliks: number;
  completionRate: number;
  topVehicles: Array<{ vehicleId: number; brand: string; model: string; bookingsCount: number; revenuePaisa: number }>;
  topCities: Array<{ city: string; bookingsCount: number; gmvPaisa: number }>;
  dailyBookings: Array<{ date: string; count: number }>;
  dailyRevenue: Array<{ date: string; amountPaisa: number }>;
  userGrowth: Array<{ date: string; newUsers: number }>;
  funnel: { visitors: number; searches: number; vehicleViews: number; bookingStarted: number; bookingCompleted: number };
}

export interface Commission {
  rate: number;
  earnedLast30DaysPaisa: number;
}

export interface Region {
  id: number;
  city: string;
  area: string;
  pincode: string;
  isActive: boolean;
  launchedAt: string | null;
}

export interface CreateRegionDto {
  city: string;
  area: string;
  pincode: string;
  isActive: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

// ── Auth ──
export const adminLogin = (email: string, password: string) =>
  apiClient.post<{ token: string }>('/auth/admin/login', { email, password });

// ── Users ──
export const getUsers = (params: PaginationParams) =>
  apiClient.get<PaginatedResponse<User>>('/admin/users', { params });

export const getUserById = (userId: number) =>
  apiClient.get<User & { kycDocuments: KycDocument[]; bookingHistory: Booking[] }>(`/admin/users/${userId}`);

export const updateUserKyc = (userId: number, docId: number, action: 'approve' | 'reject', reason?: string) =>
  apiClient.patch(`/admin/users/${userId}/kyc/${docId}`, { action, reason });

export const suspendUser = (userId: number) =>
  apiClient.patch(`/admin/users/${userId}/suspend`);

export const reinstateUser = (userId: number) =>
  apiClient.patch(`/admin/users/${userId}/reinstate`);

export const updateTrustScore = (userId: number, score: number) =>
  apiClient.patch(`/admin/users/${userId}/trust-score`, { score });

export const bulkApproveKyc = (userIds: number[]) =>
  apiClient.post('/admin/users/bulk-approve-kyc', { userIds });

// ── Vehicles ──
export const getPendingVehicles = () =>
  apiClient.get<PaginatedResponse<Vehicle>>('/admin/vehicles/pending');

export const getAllVehicles = (params: PaginationParams) =>
  apiClient.get<PaginatedResponse<Vehicle>>('/admin/vehicles', { params });

export const getVehicleById = (id: number) =>
  apiClient.get<Vehicle & { bookings: Booking[] }>(`/admin/vehicles/${id}`);

export const approveVehicle = (id: number) =>
  apiClient.patch(`/admin/vehicles/${id}/approve`);

export const rejectVehicle = (id: number, reason: string) =>
  apiClient.patch(`/admin/vehicles/${id}/reject`, { reason });

export const suspendVehicle = (id: number) =>
  apiClient.patch(`/admin/vehicles/${id}/suspend`);

export const unsuspendVehicle = (id: number) =>
  apiClient.patch(`/admin/vehicles/${id}/unsuspend`);

export const bulkApproveVehicles = (ids: number[]) =>
  apiClient.post('/admin/vehicles/bulk-approve', { ids });

// ── Bookings ──
export const getAllBookings = (params: PaginationParams) =>
  apiClient.get<PaginatedResponse<Booking>>('/admin/bookings', { params });

export const getBookingById = (id: number) =>
  apiClient.get<Booking & { paymentRecords: unknown[] }>(`/admin/bookings/${id}`);

export const issueRefund = (bookingId: number, amountPaisa: number, reason: string) =>
  apiClient.post(`/admin/bookings/${bookingId}/refund`, { amountPaisa, reason });

export const resolveDispute = (bookingId: number, notes: string, favorUserId: number) =>
  apiClient.patch(`/admin/bookings/${bookingId}/resolve-dispute`, { notes, favorUserId });

export const overrideBookingStatus = (bookingId: number, status: string, notes: string) =>
  apiClient.patch(`/admin/bookings/${bookingId}/override-status`, { status, notes });

// ── Analytics ──
export const getAnalytics = (params: { dateFrom?: string; dateTo?: string }) =>
  apiClient.get<Analytics>('/admin/analytics', { params });

// ── Commission ──
export const getCommission = () =>
  apiClient.get<Commission>('/admin/commission');

export const setCommission = (rate: number) =>
  apiClient.patch('/admin/commission', { rate });

// ── Regions ──
export const getRegions = (params?: { city?: string; isActive?: boolean }) =>
  apiClient.get<Region[]>('/admin/regions', { params });

export const createRegion = (dto: CreateRegionDto) =>
  apiClient.post<Region>('/admin/regions', dto);

export const toggleRegion = (id: number, active: boolean) =>
  apiClient.patch(`/admin/regions/${id}/toggle`, { isActive: active });

// ── Notifications ──
export interface SendNotificationDto {
  title: string;
  body: string;
  target: 'all' | 'maaliks' | 'kiraydaars' | string;
}

export interface NotificationHistory {
  id: number;
  title: string;
  body: string;
  target: string;
  sentAt: string;
  recipientCount: number;
}

export const sendNotification = (dto: SendNotificationDto) =>
  apiClient.post('/admin/notifications/broadcast', dto);

export const getNotificationHistory = () =>
  apiClient.get<NotificationHistory[]>('/admin/notifications/history');

export default apiClient;
