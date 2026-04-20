import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native'
import { router } from 'expo-router'
import { Colors } from '../../../../shared/constants/theme'

interface HeaderProps {
  title?: string
  onBack?: () => void
  showBack?: boolean
  right?: React.ReactNode
  style?: ViewStyle
}

const Header = React.memo(function Header({
  title,
  onBack,
  showBack = true,
  right,
  style,
}: HeaderProps) {
  function handleBack(): void {
    if (onBack) onBack()
    else if (router.canGoBack()) router.back()
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.side}>
        {showBack ? (
          <TouchableOpacity onPress={handleBack} hitSlop={12} style={styles.backBtn}>
            <Text style={styles.backIcon}>‹</Text>
          </TouchableOpacity>
        ) : null}
      </View>
      <Text style={styles.title} numberOfLines={1}>
        {title ?? ''}
      </Text>
      <View style={styles.side}>{right}</View>
    </View>
  )
})

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    minHeight: 52,
  },
  side: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 30,
    lineHeight: 30,
    fontWeight: '400',
    color: Colors.text,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
})

export default Header
