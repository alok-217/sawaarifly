/**
 * SawaariFy Design Tokens
 * Framework-agnostic. Consumed by mobile (React Native) and admin/web (Next.js/Tailwind).
 */

export const Colors = {
  // Brand — primary
  primary:        '#1B2D4F', // Navy
  primaryLight:   '#2A4270',
  primaryXLight:  '#EEF1F6',

  // Brand — secondary / accent
  secondary:      '#E8913A', // Amber
  secondaryLight: '#F4B76E',
  secondaryXLight:'#FFF4E8',

  // Semantic — success
  success:        '#2EAF6E',
  successBg:      '#EAFAF1',

  // Semantic — error
  error:          '#D94452',
  errorBg:        '#FDF0F1',

  // Semantic — warning
  warning:        '#F59E0B',
  warningBg:      '#FFFBEB',

  // Text
  text:           '#0F1729',
  textSecondary:  '#5A6478',
  textTertiary:   '#8E95A4',

  // Surfaces
  border:         '#E2E5EB',
  background:     '#F5F6F9',
  card:           '#FFFFFF',
  input:          '#F1F3F6',

  // Glow / overlay
  glow:           'rgba(232,145,58,0.15)',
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

/**
 * Spacing scale (in dp/px).
 * Keys 1-12 map to multiples of 4.
 */
export const Spacing = {
  1:  4,
  2:  8,
  3:  12,
  4:  16,
  5:  20,
  6:  24,
  8:  32,
  12: 48,
} as const

export type SpacingKey = keyof typeof Spacing

/**
 * Typography sizes (in sp/px).
 */
export const Typography = {
  size: {
    xs:   10,
    sm:   12,
    base: 14,
    md:   16,
    lg:   18,
    xl:   20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
  },
  weight: {
    regular: '400',
    medium:  '500',
    semibold:'600',
    bold:    '700',
  },
  lineHeight: {
    tight:  1.2,
    normal: 1.5,
    loose:  1.75,
  },
} as const
