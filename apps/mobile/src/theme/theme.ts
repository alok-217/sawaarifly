import { StyleSheet } from 'react-native'
import { Colors, Radii, Shadows } from '../../../../shared/constants/theme'
import { FontFamily, FontSize, LineHeight } from './typography'
import { spacing } from './spacing'

/**
 * SawaariFy mobile theme — React Native StyleSheet-compatible tokens.
 * Import this in components instead of raw color/size values.
 */

export const theme = {
  colors:     Colors,
  spacing,
  radii:      Radii,
  shadows:    Shadows,
  font:       FontFamily,
  fontSize:   FontSize,
  lineHeight: LineHeight,
} as const

/**
 * Pre-built base StyleSheet for common primitives.
 * Extend in component files, don't override here.
 */
export const baseStyles = StyleSheet.create({
  // Layout
  flex1: { flex: 1 },
  row:   { flexDirection: 'row' },
  center: {
    alignItems:     'center',
    justifyContent: 'center',
  },

  // Screens
  screenContainer: {
    flex:            1,
    backgroundColor: Colors.background,
    minWidth:        360,
  },

  // Cards / surfaces
  card: {
    backgroundColor: Colors.surface,
    borderRadius:    Radii.lg,
    padding:         spacing[4],
    ...Shadows.sm,
  },

  // Typography presets
  textPrimary: {
    color:      Colors.textPrimary,
    fontSize:   FontSize.base,
    lineHeight: LineHeight.base,
    fontFamily: FontFamily.regular ?? undefined,
  },
  textSecondary: {
    color:      Colors.textSecondary,
    fontSize:   FontSize.sm,
    lineHeight: LineHeight.sm,
    fontFamily: FontFamily.regular ?? undefined,
  },
  heading: {
    color:      Colors.textPrimary,
    fontSize:   FontSize['2xl'],
    lineHeight: LineHeight['2xl'],
    fontFamily: FontFamily.bold ?? undefined,
  },
  subheading: {
    color:      Colors.textPrimary,
    fontSize:   FontSize.xl,
    lineHeight: LineHeight.xl,
    fontFamily: FontFamily.semiBold ?? undefined,
  },

  // Buttons
  btnPrimary: {
    backgroundColor: Colors.primary,
    borderRadius:    Radii.md,
    paddingVertical:   spacing[3],
    paddingHorizontal: spacing[6],
    alignItems:      'center' as const,
  },
  btnAccent: {
    backgroundColor: Colors.accent,
    borderRadius:    Radii.md,
    paddingVertical:   spacing[3],
    paddingHorizontal: spacing[6],
    alignItems:      'center' as const,
  },
  btnLabel: {
    color:      Colors.surface,
    fontSize:   FontSize.base,
    fontFamily: FontFamily.semiBold ?? undefined,
  },
})

export type Theme = typeof theme
