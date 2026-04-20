import React, { useRef, useState, useEffect } from 'react'
import { View, TextInput, StyleSheet, Platform } from 'react-native'
import { Colors, Radii } from '../../../../shared/constants/theme'

interface OtpInputProps {
  length?: number
  value: string
  onChange: (value: string) => void
  autoFocus?: boolean
  error?: boolean
}

const OtpInput = React.memo(function OtpInput({
  length = 6,
  value,
  onChange,
  autoFocus = true,
  error = false,
}: OtpInputProps) {
  const refs = useRef<Array<TextInput | null>>([])
  const [focusedIdx, setFocusedIdx] = useState<number>(0)

  useEffect(() => {
    if (autoFocus) {
      const t = setTimeout(() => refs.current[0]?.focus(), 100)
      return () => clearTimeout(t)
    }
  }, [autoFocus])

  const chars = value.padEnd(length, ' ').split('').slice(0, length)

  function setAt(idx: number, ch: string): void {
    const clean = ch.replace(/\D/g, '')
    if (!clean) {
      const next = value.substring(0, idx)
      onChange(next)
      if (idx > 0) refs.current[idx - 1]?.focus()
      return
    }
    // Support paste — if multiple digits
    if (clean.length > 1) {
      const pasted = clean.slice(0, length)
      onChange(pasted)
      const goTo = Math.min(pasted.length, length - 1)
      refs.current[goTo]?.focus()
      return
    }
    const arr = value.split('')
    arr[idx] = clean
    const joined = arr.join('').slice(0, length)
    onChange(joined)
    if (idx < length - 1) refs.current[idx + 1]?.focus()
  }

  function onKeyPress(idx: number, key: string): void {
    if (key === 'Backspace' && !value[idx] && idx > 0) {
      refs.current[idx - 1]?.focus()
    }
  }

  return (
    <View style={styles.row}>
      {Array.from({ length }).map((_, i) => {
        const ch = chars[i] === ' ' ? '' : chars[i]
        const isFocused = focusedIdx === i
        return (
          <TextInput
            key={i}
            ref={(r) => {
              refs.current[i] = r
            }}
            style={[
              styles.box,
              isFocused && styles.boxFocused,
              error && styles.boxError,
            ]}
            value={ch}
            onChangeText={(t) => setAt(i, t)}
            onKeyPress={({ nativeEvent }) => onKeyPress(i, nativeEvent.key)}
            onFocus={() => setFocusedIdx(i)}
            keyboardType="number-pad"
            maxLength={Platform.OS === 'android' ? 1 : length}
            textContentType="oneTimeCode"
            returnKeyType="done"
          />
        )
      })}
    </View>
  )
})

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  box: {
    flex: 1,
    height: 56,
    borderRadius: Radii.md,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.input,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
  },
  boxFocused: {
    borderColor: Colors.primary,
    backgroundColor: Colors.card,
  },
  boxError: {
    borderColor: Colors.error,
  },
})

export default OtpInput
