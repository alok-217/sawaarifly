export const VEHICLE_CATEGORIES = [
  'SCOOTY',
  'MOTORCYCLE',
  'CAR',
  'AUTO',
  'ERICKSHAW',
  'BICYCLE',
] as const

export type VehicleCategory = typeof VEHICLE_CATEGORIES[number]

export const VEHICLE_CATEGORY_LABELS: Record<
  VehicleCategory,
  { hi: string; en: string; hng: string; emoji: string }
> = {
  SCOOTY:     { hi: 'स्कूटी',    en: 'Scooty',      hng: 'Scooty',     emoji: '🛵' },
  MOTORCYCLE: { hi: 'बाइक',      en: 'Motorcycle',  hng: 'Bike',       emoji: '🏍️' },
  CAR:        { hi: 'कार',       en: 'Car',         hng: 'Car',        emoji: '🚗' },
  AUTO:       { hi: 'ऑटो',       en: 'Auto',        hng: 'Auto',       emoji: '🛺' },
  ERICKSHAW:  { hi: 'ई-रिक्शा',  en: 'E-Rickshaw',  hng: 'E-Rickshaw', emoji: '⚡' },
  BICYCLE:    { hi: 'साइकिल',    en: 'Bicycle',     hng: 'Cycle',      emoji: '🚲' },
}

export const FUEL_TYPES = ['PETROL', 'DIESEL', 'ELECTRIC', 'CNG'] as const
export type FuelType = typeof FUEL_TYPES[number]

export const TRANSMISSION_TYPES = ['MANUAL', 'AUTOMATIC'] as const
export type TransmissionType = typeof TRANSMISSION_TYPES[number]
