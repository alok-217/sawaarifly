import { useState, useRef } from 'react'
import {
  View, Text, StyleSheet, SafeAreaView,
  TouchableOpacity, Image, Alert,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as ImagePickerLib from 'expo-image-picker'
import { useAppTranslation } from '../../src/hooks/useAppTranslation'
import { Colors, Radii } from '../../../../shared/constants/theme'
import Button from '../../src/components/Button'
import { users } from '../../src/services/api'

export default function SelfieScreen() {
  const { t } = useAppTranslation()
  const { role } = useLocalSearchParams<{ role: string }>()

  const [selfieUri, setSelfieUri] = useState<string | null>(null)
  const [loading, setLoading]     = useState(false)

  async function takeSelfie() {
    const { status } = await ImagePickerLib.requestCameraPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Camera needed', 'Allow camera access to take a selfie for KYC.')
      return
    }
    const result = await ImagePickerLib.launchCameraAsync({
      cameraType:    ImagePickerLib.CameraType.front,
      allowsEditing: true,
      aspect:        [1, 1],
      quality:       0.7,
    })
    if (!result.canceled && result.assets[0]) {
      setSelfieUri(result.assets[0].uri)
    }
  }

  async function submit() {
    if (!selfieUri) return
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('file', { uri: selfieUri, name: 'selfie.jpg', type: 'image/jpeg' } as never)
      fd.append('type', 'AADHAAR') // placeholder — backend should accept SELFIE type
      await users.uploadDocument('aadhaar', fd)
    } catch {
      // Non-blocking — continue even if selfie upload fails
    } finally {
      setLoading(false)
    }
    router.push({
      pathname: '/(auth)/success',
      params: { role },
    })
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.step}>6 of 6</Text>
          <Text style={styles.title}>{t('selfie_title')}</Text>
          <Text style={styles.subtitle}>{t('selfie_subtitle')}</Text>
        </View>

        {/* Preview / placeholder */}
        {selfieUri ? (
          <View style={styles.previewWrapper}>
            <Image source={{ uri: selfieUri }} style={styles.preview} />
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderEmoji}>🤳</Text>
            <Text style={styles.placeholderHint}>{t('selfie_hint')}</Text>
          </View>
        )}

        {/* Camera btn */}
        <View style={styles.actions}>
          {selfieUri ? (
            <>
              <Button
                label={t('selfie_retake')}
                onPress={takeSelfie}
                variant="outline"
                size="md"
              />
              <Button
                label={t('selfie_use_photo')}
                onPress={submit}
                loading={loading}
                size="md"
              />
            </>
          ) : (
            <Button
              label={t('btn_take_photo')}
              onPress={takeSelfie}
              size="lg"
            />
          )}
        </View>

        {/* Skip */}
        <TouchableOpacity
          style={styles.skip}
          onPress={() => router.push({ pathname: '/(auth)/success', params: { role } })}
        >
          <Text style={styles.skipText}>{t('btn_skip')}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:              { flex: 1, backgroundColor: Colors.background },
  container:         { flex: 1, padding: 24, minWidth: 360 },
  header:            { marginBottom: 28 },
  step:              { fontSize: 12, color: Colors.textTertiary, fontWeight: '600', marginBottom: 8 },
  title:             { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  subtitle:          { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  previewWrapper:    { alignItems: 'center', marginBottom: 24 },
  preview:           { width: 220, height: 220, borderRadius: 110, borderWidth: 3, borderColor: Colors.primary },
  placeholder: {
    alignItems: 'center', justifyContent: 'center',
    flex: 1, gap: 12,
  },
  placeholderEmoji:  { fontSize: 80 },
  placeholderHint:   { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  actions:           { flexDirection: 'row', gap: 12, marginTop: 'auto' as never, marginBottom: 12 },
  skip:              { alignItems: 'center', paddingVertical: 12 },
  skipText:          { fontSize: 13, color: Colors.textSecondary, textDecorationLine: 'underline' },
})
