import { useState } from 'react'
import {
  View, Text, StyleSheet, SafeAreaView,
  TouchableOpacity, KeyboardAvoidingView, Platform, Alert,
} from 'react-native'
import { router } from 'expo-router'
import { useAppTranslation } from '../../src/hooks/useAppTranslation'
import { Colors, Radii } from '../../../../shared/constants/theme'
import Button from '../../src/components/Button'
import Input from '../../src/components/Input'
import { auth } from '../../src/services/api'

export default function PhoneScreen() {
  const { t } = useAppTranslation()
  const [phone, setPhone]     = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  function validate(v: string): boolean {
    return /^[6-9]\d{9}$/.test(v)
  }

  async function sendOtp() {
    const trimmed = phone.trim()
    if (!validate(trimmed)) {
      setError('Valid 10-digit Indian mobile number required')
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await auth.sendOtp(trimmed)
      router.push({
        pathname: '/(auth)/otp',
        params: { phone: trimmed, sessionId: res.sessionId },
      })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to send OTP. Try again.'
      Alert.alert('Error', msg)
    } finally {
      setLoading(false)
    }
  }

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
              <Text style={styles.icon}>📱</Text>
            </View>
            <Text style={styles.title}>{t('phone_input_title')}</Text>
            <Text style={styles.subtitle}>{t('phone_input_subtitle')}</Text>
          </View>

          {/* Phone input */}
          <View style={styles.inputWrapper}>
            <View style={styles.prefixBox}>
              <Text style={styles.flag}>🇮🇳</Text>
              <Text style={styles.prefix}>+91</Text>
            </View>
            <View style={styles.inputFlex}>
              <Input
                placeholder={t('phone_input_placeholder')}
                value={phone}
                onChangeText={(v) => {
                  setPhone(v.replace(/\D/g, '').slice(0, 10))
                  setError('')
                }}
                keyboardType="phone-pad"
                maxLength={10}
                autoFocus
                error={error}
              />
            </View>
          </View>

          {/* Note */}
          <Text style={styles.note}>{t('phone_input_note')}</Text>

          {/* CTA */}
          <Button
            label={t('btn_get_otp')}
            onPress={sendOtp}
            loading={loading}
            disabled={phone.length < 10}
            size="lg"
            style={styles.cta}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: Colors.background },
  flex:         { flex: 1 },
  container:    { flex: 1, padding: 24, minWidth: 360 },
  backBtn:      { marginBottom: 16 },
  backText:     { fontSize: 14, color: Colors.primary, fontWeight: '500' },
  header:       { alignItems: 'center', marginBottom: 36 },
  iconBg: {
    width: 72, height: 72, borderRadius: 36,
    backgroundColor: Colors.primaryXLight,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
  },
  icon:         { fontSize: 32 },
  title:        { fontSize: 22, fontWeight: '700', color: Colors.text, textAlign: 'center', marginBottom: 8 },
  subtitle:     { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  inputWrapper: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginBottom: 8 },
  prefixBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.card, borderRadius: Radii.md,
    borderWidth: 1.5, borderColor: Colors.border,
    paddingHorizontal: 12, height: 48, gap: 4,
  },
  flag:         { fontSize: 18 },
  prefix:       { fontSize: 14, fontWeight: '600', color: Colors.text },
  inputFlex:    { flex: 1 },
  note:         { fontSize: 12, color: Colors.textTertiary, marginBottom: 28, textAlign: 'center' },
  cta:          { marginTop: 'auto' as never },
})
