/**
 * SawaariFy Design Tokens
 * Framework-agnostic. Consumed by mobile (React Native) and admin/web (Next.js/Tailwind).
 */

export const Colors = {
  // Brand
  primary:   '#1B2D4F', // Navy
  accent:    '#E8913A', // Amber

  // Semantic
  success:   '#2E7D32',
  error:     '#C62828',
  warning:   '#F57F17',

  // Surface
  background: '#F8F9FA',
  surface:    '#FFFFFF',

  // Text
  textPrimary:   '#1A1A1A',
  textSecondary: '#6B7280',
} as const

export type ColorKey = keyof typeof Colors

export const Radii = {
  sm:   4,
  md:   8,
  lg:   12,
  xl:   16,
  full: 9999,
} as const

export const Shadows = {
  sm: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius:  2,
    elevation:     2,
  },
  md: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius:  4,
    elevation:     4,
  },
  lg: {
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius:  8,
    elevation:     8,
  },
} as const
