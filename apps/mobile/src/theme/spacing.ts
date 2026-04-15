/**
 * SawaariFy spacing scale — 4-point grid.
 * Usage: spacing[4] → 16, spacing[6] → 24
 */

export const spacing = {
  1:  4,
  2:  8,
  3:  12,
  4:  16,
  5:  20,
  6:  24,
  8:  32,
  12: 48,
} as const

export type SpacingKey = keyof typeof spacing
