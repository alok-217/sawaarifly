import React from 'react'
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native'
import { Colors, Radii } from '../../../../shared/constants/theme'

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps {
  label: string
  onPress: () => void
  variant?: Variant
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  size?: Size
  style?: ViewStyle
}

const Button = React.memo(function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = true,
  size = 'md',
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.75}
      style={[
        styles.base,
        sizeStyles[size],
        variantStyles[variant].button,
        fullWidth && styles.fullWidth,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'outline' || variant === 'ghost' ? Colors.primary : '#FFFFFF'}
        />
      ) : (
        <Text style={[styles.label, sizeLabel[size], variantStyles[variant].label]}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  )
})

const styles = StyleSheet.create({
  base: {
    borderRadius: Radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  } as ViewStyle,
  fullWidth: {
    width: '100%',
  } as ViewStyle,
  disabled: {
    opacity: 0.45,
  } as ViewStyle,
  label: {
    fontWeight: '700',
    letterSpacing: 0.2,
  } as TextStyle,
})

const sizeStyles: Record<Size, ViewStyle> = {
  sm: { minHeight: 40, paddingVertical: 8,  paddingHorizontal: 16 },
  md: { minHeight: 48, paddingVertical: 13, paddingHorizontal: 20 },
  lg: { minHeight: 56, paddingVertical: 16, paddingHorizontal: 24 },
}

const sizeLabel: Record<Size, TextStyle> = {
  sm: { fontSize: 13 },
  md: { fontSize: 14 },
  lg: { fontSize: 16 },
}

const variantStyles: Record<Variant, { button: ViewStyle; label: TextStyle }> = {
  primary: {
    button: { backgroundColor: Colors.primary },
    label:  { color: '#FFFFFF' },
  },
  secondary: {
    button: { backgroundColor: Colors.secondary },
    label:  { color: '#FFFFFF' },
  },
  outline: {
    button: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: Colors.primary },
    label:  { color: Colors.primary },
  },
  ghost: {
    button: { backgroundColor: 'transparent' },
    label:  { color: Colors.primary },
  },
  danger: {
    button: { backgroundColor: Colors.error },
    label:  { color: '#FFFFFF' },
  },
}

export default Button
