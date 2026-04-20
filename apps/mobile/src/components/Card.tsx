import React, { ReactNode } from 'react'
import { View, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native'
import { Colors, Radii, Shadows } from '../../../../shared/constants/theme'

interface CardProps {
  children: ReactNode
  style?: ViewStyle
  onPress?: () => void
}

const Card = React.memo(function Card({ children, style, onPress }: CardProps) {
  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.85}
        style={[styles.card, style]}
      >
        {children}
      </TouchableOpacity>
    )
  }
  return <View style={[styles.card, style]}>{children}</View>
})

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radii.lg,
    padding: 16,
    ...Shadows.sm,
  } as ViewStyle,
})

export default Card
