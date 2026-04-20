/** Mirrors Prisma Language enum */
export type Language = 'EN' | 'HI' | 'HNG'

/** Mirrors Prisma PrimaryRole enum */
export type PrimaryRole = 'MAALIK' | 'KIRAYDAAR' | 'BOTH'

/** Mirrors Prisma KycStatus enum */
export type KycStatus = 'PENDING' | 'VERIFIED' | 'REJECTED'

/** Mirrors Prisma DocumentType enum */
export type DocumentType = 'AADHAAR' | 'PAN' | 'DRIVING_LICENSE'

/** Mirrors Prisma DocumentStatus enum */
export type DocumentStatus = 'PENDING' | 'VERIFIED' | 'REJECTED'

export interface User {
  id:           string
  phone:        string
  email?:       string
  name?:        string
  photo_url?:   string
  primary_role: PrimaryRole
  language:     Language
  kyc_status:   KycStatus
  /** Integer 0–100 (higher = more trustworthy) */
  trust_score:  number
  current_city?: string
  created_at:   string
}

export interface Document {
  id:          string
  user_id:     string
  type:        DocumentType
  file_url:    string
  /** OCR extracted fields, e.g. { name, dob, aadhaar_number } */
  ocr_data?:   Record<string, string>
  status:      DocumentStatus
  verified_at?: string
}

export interface UserProfile extends User {
  documents: Document[]
}

/** Badge labels earned by a Maalik */
export type MaalikBadge =
  | 'VERIFIED'
  | 'TOP_RATED'
  | 'SUPER_MAALIK'
  | 'QUICK_RESPONDER'

export interface MaalikPublicProfile extends UserProfile {
  badges:         MaalikBadge[]
  fleet_count:    number
  avg_rating:     number
  review_count:   number
  /** Average response time in minutes */
  response_time_min?: number
}
