import { Platform } from 'react-native'

/**
 * SawaariFy typography scale.
 * Body font: Noto Sans (supports Devanagari for Hindi).
 * Platform fallbacks ensure correct rendering on both iOS and Android.
 */

export const FontFamily = {
  regular: Platform.select({
    android: 'NotoSans-Regular',
    ios:     'NotoSans-Regular',
    default: 'System',
  }),
  medium: Platform.select({
    android: 'NotoSans-Medium',
    ios:     'NotoSans-Medium',
    default: 'System',
  }),
  semiBold: Platform.select({
    android: 'NotoSans-SemiBold',
    ios:     'NotoSans-SemiBold',
    default: 'System',
  }),
  bold: Platform.select({
    android: 'NotoSans-Bold',
    ios:     'NotoSans-Bold',
    default: 'System',
  }),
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
