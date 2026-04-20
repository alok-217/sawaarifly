export interface ApiResponse<T = unknown> {
  success:  boolean
  data?:    T
  error?:   string
  message?: string
  /** Machine-readable error code from ErrorCode union */
  code?:    string
}

export interface PaginatedResponse<T> {
  items:   T[]
  total:   number
  page:    number
  limit:   number
  hasMore: boolean
}
