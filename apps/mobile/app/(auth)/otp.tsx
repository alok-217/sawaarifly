import { useState, useEffect, useRef } from 'react'
import {
  View, Text, StyleSheet, SafeAreaView,
  TouchableOpacity, KeyboardAvoidingView, Platform, Alert,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useAppTranslation } from '../../src/hooks/useAppTranslation'
import { Colors } from '../../../../shared/constants/theme'
import Button from '../../src/components/Button'
import OtpInput from '../../src/components/OtpInput'
import { auth } from '../../src/services/api'
import { saveTokens, saveUser } from '../../src/services/storage'
import useAuthStore from '../../src/store/authStore'

const OTP_LENGTH = 6
const RESEND_SECONDS = 30

export default function OtpScreen() {
  const { t } = useAppTranslation()
  const { phone, sessionId } = useLocalSearchParams<{ phone: string; sessionId: string }>()
  const setAuth = useAuthStore((s) => s.setAuth)

  const [otp, setOtp]             = useState('')
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  const [countdown, setCountdown] = useState(RESEND_SECONDS)
  const [resending, setResending] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Start resend timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(timerRef.current!)
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  // Auto-submit when all 6 digits entered
  useEffect(() => {
    if (otp.length === OTP_LENGTH) verify()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otp])

  async function verify() {
    if (otp.length < OTP_LENGTH) return
    setError('')
    setLoading(true)
    try {
      const res = await auth.verifyOtp(phone, otp, sessionId)

      if (res.requiresRegistration) {
        // New user — go to role selection
        router.push({
          pathname: '/(auth)/role',
          params: { phone, sessionId },
        })
        return
      }

      // Existing user — save tokens & navigate home
      if (res.accessToken && res.refreshToken && res.user) {
        await saveTokens(res.accessToken, res.refreshToken)
        await saveUser({
          id:          res.user.id,
          name:        res.user.name,
          phone:       res.user.phone,
          email:       res.user.email,
          role:        res.user.role,
          kyc_status:  res.user.kyc_status,
          trust_score: res.user.trust_score,
        })
        setAuth(res.user, res.accessToken)

        const role = res.user.role
        if (role === 'maalik') {
          router.replace('/(maalik)/dashboard')
        } else {
          router.replace('/(kiraydaar)/home')
        }
      }
    } catch {
      setError('Invalid OTP. Please try again.')
      setOtp('')
    } finally {
      setLoading(false)
    }
  }

  async function resendOtp() {
    if (countdown > 0) return
    setResending(true)
    try {
      await auth.sendOtp(phone)
      setCountdown(RESEND_SECONDS)
      timerRef.current = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) { clearInterval(timerRef.current!); return 0 }
          return c - 1
        })
      }, 1000)
      setOtp('')
      setError('')
    } catch {
      Alert.alert('Error', 'Could not resend OTP. Try again.')
    } finally {
      setResending(false)
    }
  }

  const maskedPhone = `+91 ${phone.slice(0, 2)}XXXXXX${phone.slice(-2)}`

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          {/* Back */}
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← {t('btn_back')}</Text>
          </TouchableOpacity>

          {/* Header */}
          <View style={styles.header}>
            <View style={styles.iconBg}>
              <Text style={styles.icon}>🔑</Text>
            </View>
            <Text style={styles.title}>{t('otp_title')}</Text>
            <Text style={styles.subtitle}>
              {t('otp_subtitle').replace('{phone}', maskedPhone)}
            </Text>
          </View>

          {/* OTP boxes */}
          <View style={styles.otpWrapper}>
            <OtpInput
              length={OTP_LENGTH}
              value={otp}
              onChange={(v) => { setOtp(v); setError('') }}
              error={!!error}
            />
            {error ? <Text style={styles.errorText}>{error}</Text> : null}
          </View>

          {/* Resend */}
          <View style={styles.resendRow}>
            {countdown > 0 ? (
              <Text style={styles.resendTimer}>
                {t('otp_resend_in').replace('{seconds}', String(countdown))}
              </Text>
            ) : (
              <TouchableOpacity onPress={resendOtp} disabled={resending}>
                <Text style={styles.resendLink}>{t('otp_resend_now')}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Change phone */}
          <TouchableOpacity onPress={() => router.back()} style={styles.changePhone}>
            <Text style={styles.changePhoneText}>{t('otp_change_phone')}</Text>
          </TouchableOpacity>

          {/* Verify button */}
          <Button
            label={t('btn_verify')}
            onPress={verify}
            loading={loading}
            disabled={otp.length < OTP_LENGTH}
            size="lg"
            style={styles.cta}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: Colors.background },
  flex:        { flex: 1 },
  container:   { flex: 1, padding: 24, minWidth: 360 },
  backBtn:     { marginBottom: 16 },
  backText:    { fontSize: 14, color: Colors.primary, fontWeight: '500' },
  header:      { alignItems: 'center', marginBottom: 36 },
  iconBg: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: '#EEF1F6',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  icon:        { fontSize: 32 },
  title:       { fontSize: 22, fontWeight: '700', color: Colors.text, textAlign: 'center', marginBottom: 8 },
  subtitle:    { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  otpWrapper:  { marginBottom: 24 },
  errorText:   { color: Colors.error, fontSize: 12, textAlign: 'center', marginTop: 8 },
  resendRow:   { alignItems: 'center', marginBottom: 12 },
  resendTimer: { fontSize: 13, color: Colors.textSecondary },
  resendLink:  { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  changePhone: { alignItems: 'center', marginBottom: 32 },
  changePhoneText: { fontSize: 13, color: Colors.textSecondary, textDecorationLine: 'underline' },
  cta:         { marginTop: 'auto' as never },
})
