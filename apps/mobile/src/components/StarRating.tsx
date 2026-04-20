import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { Colors } from '../../../../shared/constants/theme'

interface StarRatingProps {
  value: number
  onChange?: (value: number) => void
  size?: number
  readOnly?: boolean
  max?: number
}

const StarRating = React.memo(function StarRating({
  value,
  onChange,
  size = 32,
  readOnly = false,
  max = 5,
}: StarRatingProps) {
  return (
    <View style={styles.row}>
      {Array.from({ length: max }).map((_, i) => {
        const filled = i < Math.round(value)
        const star = (
          <Text style={[styles.star, { fontSize: size, color: filled ? Colors.secondary : Colors.border }]}>
            {filled ? '★' : '☆'}
          </Text>
        )
        if (readOnly || !onChange) {
          return <View key={i}>{star}</View>
        }
        return (
          <TouchableOpacity
            key={i}
            onPress={() => onChange(i + 1)}
            activeOpacity={0.7}
            style={styles.btn}
          >
            {star}
          </TouchableOpacity>
        )
      })}
    </View>
  )
})

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  btn: {
    padding: 2,
  },
  star: {
    fontWeight: '700',
  },
})

export default StarRating
