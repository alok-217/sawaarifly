import { useEffect, useRef } from 'react'
import {
  View, Text, StyleSheet, SafeAreaView,
  Animated, Easing,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useAppTranslation } from '../../src/hooks/useAppTranslation'
import { Colors, Radii } from '../../../../shared/constants/theme'
import Button from '../../src/components/Button'

export default function SuccessScreen() {
  const { t } = useAppTranslation()
  const { role } = useLocalSearchParams<{ role: string }>()

  // Scale-in animation for checkmark
  const scaleAnim  = useRef(new Animated.Value(0)).current
  const opacityAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1, friction: 5, tension: 80,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1, duration: 400, easing: Easing.ease,
        useNativeDriver: true,
      }),
    ]).start()
  }, [])

  function goHome() {
    if (role === 'maalik') {
      router.replace('/(maalik)/dashboard')
    } else {
      router.replace('/(kiraydaar)/home')
    }
  }

  const isMaalik = role === 'maalik'

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Animated checkmark */}
        <Animated.View style={[styles.checkCircle, { transform: [{ scale: scaleAnim }], opacity: opacityAnim }]}>
          <Text style={styles.checkMark}>✓</Text>
        </Animated.View>

        {/* Text */}
        <Text style={styles.title}>{t('onboarding_success_title')}</Text>
        <Text style={styles.subtitle}>{t('onboarding_success_subtitle')}</Text>

        {/* KYC status note */}
        <View style={styles.kycNote}>
          <Text style={styles.kycNoteIcon}>⏳</Text>
          <Text style={styles.kycNoteText}>
            Your documents are under review. You can still explore vehicles while we verify.
          </Text>
        </View>

        {/* CTA */}
        <Button
          label={isMaalik ? t('onboarding_success_maalik_cta') : t('onboarding_success_kiraydaar_cta')}
          onPress={goHome}
          size="lg"
          style={styles.cta}
        />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: Colors.background },
  container: {
    flex: 1, padding: 24, alignItems: 'center',
    justifyContent: 'center', minWidth: 360,
  },
  checkCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: Colors.success,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 28,
  },
  checkMark:    { fontSize: 48, color: '#fff', fontWeight: '800' },
  title:        { fontSize: 26, fontWeight: '800', color: Colors.text, textAlign: 'center', marginBottom: 10 },
  subtitle:     { fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  kycNote: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: '#FFFBEB', borderRadius: Radii.lg,
    padding: 14, marginBottom: 40, width: '100%',
    borderWidth: 1, borderColor: '#F59E0B',
  },
  kycNoteIcon:  { fontSize: 16 },
  kycNoteText:  { flex: 1, fontSize: 13, color: '#92400E', lineHeight: 18 },
  cta:          { width: '100%' },
})
