import { useState } from 'react'
import {
  View, Text, StyleSheet, SafeAreaView,
  TouchableOpacity, ScrollView, Image, Alert,
  KeyboardAvoidingView, Platform,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as ImagePickerLib from 'expo-image-picker'
import { useAppTranslation } from '../../src/hooks/useAppTranslation'
import { Colors, Radii } from '../../../../shared/constants/theme'
import Button from '../../src/components/Button'
import Input from '../../src/components/Input'
import { auth } from '../../src/services/api'
import { saveTokens, saveUser } from '../../src/services/storage'
import useAuthStore from '../../src/store/authStore'

export default function ProfileScreen() {
  const { t } = useAppTranslation()
  const { phone, sessionId, role } = useLocalSearchParams<{
    phone: string; sessionId: string; role: 'kiraydaar' | 'maalik' | 'both'
  }>()
  const setAuth = useAuthStore((s) => s.setAuth)

  const [name, setName]       = useState('')
  const [email, setEmail]     = useState('')
  const [photoUri, setPhoto]  = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors]   = useState<{ name?: string; email?: string }>({})

  async function pickPhoto() {
    const { status } = await ImagePickerLib.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow photo access to set a profile picture.')
      return
    }
    const result = await ImagePickerLib.launchImageLibraryAsync({
      mediaTypes: ImagePickerLib.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.6,
    })
    if (!result.canceled && result.assets[0]) {
      setPhoto(result.assets[0].uri)
    }
  }

  function validate() {
    const e: typeof errors = {}
    if (!name.trim() || name.trim().length < 2) e.name = 'Name must be at least 2 characters'
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function submit() {
    if (!validate()) return
    setLoading(true)
    try {
      const res = await auth.register({
        name:      name.trim(),
        phone,
        email:     email.trim() || undefined,
        role,
        sessionId,
      })

      await saveTokens(res.accessToken, res.refreshToken)
      await saveUser({
        id:         res.user.id,
        name:       res.user.name,
        phone:      res.user.phone,
        email:      res.user.email,
        role:       res.user.role,
        kyc_status: res.user.kyc_status,
      })
      setAuth(res.user, res.accessToken)

      // Continue onboarding
      router.push({
        pathname: '/(auth)/location',
        params: { role },
      })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Registration failed. Try again.'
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
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.step}>3 of 5</Text>
            <Text style={styles.title}>{t('profile_create_title')}</Text>
            <Text style={styles.subtitle}>{t('profile_create_subtitle')}</Text>
          </View>

          {/* Avatar picker */}
          <TouchableOpacity style={styles.avatarWrapper} onPress={pickPhoto}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarIcon}>👤</Text>
              </View>
            )}
            <View style={styles.avatarBadge}>
              <Text style={styles.avatarBadgeText}>+</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.photoHint}>{t('profile_photo_hint')}</Text>

          {/* Fields */}
          <Input
            label={t('profile_name_label')}
            placeholder={t('profile_name_placeholder')}
            value={name}
            onChangeText={(v) => { setName(v); setErrors((e) => ({ ...e, name: undefined })) }}
            error={errors.name}
            autoFocus
          />
          <Input
            label={t('profile_email_label')}
            placeholder={t('profile_email_placeholder')}
            value={email}
            onChangeText={(v) => { setEmail(v); setErrors((e) => ({ ...e, email: undefined })) }}
            keyboardType="email-address"
            error={errors.email}
          />

          <Button
            label={t('btn_continue')}
            onPress={submit}
            loading={loading}
            disabled={!name.trim()}
            size="lg"
            style={styles.cta}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:              { flex: 1, backgroundColor: Colors.background },
  flex:              { flex: 1 },
  scroll:            { flex: 1 },
  content:           { padding: 24, minWidth: 360, paddingBottom: 40 },
  header:            { marginBottom: 28 },
  step:              { fontSize: 12, color: Colors.textTertiary, fontWeight: '600', marginBottom: 8 },
  title:             { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  subtitle:          { fontSize: 14, color: Colors.textSecondary },
  avatarWrapper:     { alignSelf: 'center', marginBottom: 8, position: 'relative' },
  avatar:            { width: 88, height: 88, borderRadius: 44 },
  avatarPlaceholder: {
    width: 88, height: 88, borderRadius: 44,
    backgroundColor: Colors.primaryXLight,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarIcon:        { fontSize: 36 },
  avatarBadge: {
    position: 'absolute', bottom: 0, right: 0,
    width: 28, height: 28, borderRadius: 14,
    backgroundColor: Colors.secondary,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: Colors.background,
  },
  avatarBadgeText:   { color: '#fff', fontSize: 18, fontWeight: '700', lineHeight: 22 },
  photoHint:         { textAlign: 'center', fontSize: 12, color: Colors.textTertiary, marginBottom: 24 },
  cta:               { marginTop: 16 },
})
