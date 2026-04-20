/** Mirrors Prisma VehicleCategory enum */
export type VehicleCategory =
  | 'SCOOTY'
  | 'MOTORCYCLE'
  | 'CAR'
  | 'AUTO'
  | 'ERICKSHAW'
  | 'BICYCLE'

/** Mirrors Prisma FuelType enum */
export type FuelType = 'PETROL' | 'DIESEL' | 'ELECTRIC' | 'CNG'

/** Mirrors Prisma Transmission enum */
export type Transmission = 'MANUAL' | 'AUTOMATIC'

/** Mirrors Prisma VehicleStatus enum */
export type VehicleStatus = 'DRAFT' | 'PENDING' | 'ACTIVE' | 'PAUSED' | 'SUSPENDED'

/** Mirrors Prisma AvailabilityType enum */
export type AvailabilityType = 'AVAILABLE' | 'BLOCKED' | 'BOOKED'

export interface Vehicle {
  id:               string
  maalik_id:        string
  category:         VehicleCategory
  brand:            string
  model:            string
  year:             number
  fuel:             FuelType
  transmission:     Transmission
  reg_number:       string
  insurance_expiry: string   // ISO date string
  puc_expiry:       string   // ISO date string
  photos:           string[]
  /** In paisa */
  price_per_hour:   number
  /** In paisa */
  price_per_day:    number
  /** In paisa */
  price_per_week:   number
  /** In paisa */
  deposit_amount:   number
  location_lat:     number
  location_lng:     number
  pincode:          string
  city:             string
  service_radius_km: number
  allows_delivery:  boolean
  status:           VehicleStatus
}

export interface VehicleWithMaalik extends Vehicle {
  maalik: {
    id:           string
    name?:        string
    photo_url?:   string
    avg_rating:   number
    review_count: number
    trust_score:  number
  }
  /** Cached average rating across all reviews */
  avg_rating:   number
  review_count: number
}

export interface Availability {
  id:         string
  vehicle_id: string
  date_from:  string // ISO datetime
  date_to:    string // ISO datetime
  type:       AvailabilityType
}

export interface VehicleSearchParams {
  lat:           number
  lng:           number
  /** Search radius in km (default 10) */
  radius?:       number
  category?:     VehicleCategory
  brand?:        string
  /** In paisa */
  minPrice?:     number
  /** In paisa */
  maxPrice?:     number
  fuelType?:     FuelType
  transmission?: Transmission
  sortBy?:       'nearest' | 'cheapest' | 'top_rated' | 'most_booked'
  /** Start of desired availability window (ISO datetime) */
  availFrom?:    string
  /** End of desired availability window (ISO datetime) */
  availTo?:      string
  page?:         number
  limit?:        number
}

export interface VehicleSearchResult {
  vehicle:      VehicleWithMaalik
  /** Straight-line distance from search coordinates */
  distance_km:  number
}
