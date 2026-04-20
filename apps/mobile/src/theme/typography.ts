/**
 * SawaariFy typography scale.
 * Using system fonts for now (safe on both iOS and Android in Expo Go).
 * Will swap to Noto Sans via expo-font once native build is set up.
 */

export const FontFamily = {
  regular:  undefined,
  medium:   undefined,
  semiBold: undefined,
  bold:     undefined,
} as const

export const FontSize = {
  xs:   12,
  sm:   14,
  base: 16,
  lg:   18,
  xl:   22,
  '2xl': 28,
} as const

export const LineHeight = {
  xs:   16,
  sm:   20,
  base: 24,
  lg:   28,
  xl:   32,
  '2xl': 36,
} as const

export type FontSizeKey = keyof typeof FontSize
