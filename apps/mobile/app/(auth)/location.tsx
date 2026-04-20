import { useState } from 'react'
import {
  View, Text, StyleSheet, SafeAreaView, Alert, ScrollView,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as Location from 'expo-location'
import { useAppTranslation } from '../../src/hooks/useAppTranslation'
import { Colors, Radii } from '../../../../shared/constants/theme'
import Button from '../../src/components/Button'
import Input from '../../src/components/Input'
import useAppStore from '../../src/store/appStore'

export default function LocationScreen() {
  const { t } = useAppTranslation()
  const { role } = useLocalSearchParams<{ role: string }>()
  const setCity    = useAppStore((s) => s.setCity)
  const setGranted = useAppStore((s) => s.setLocationGranted)

  const [locLoading, setLocLoading] = useState(false)
  const [city, setManualCity]       = useState('')
  const [detectedCity, setDetectedCity] = useState('')

  async function requestLocation() {
    setLocLoading(true)
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Enable location in Settings to find nearby vehicles.')
        setGranted(false)
        return
      }
      setGranted(true)

      const coords = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced })
      const geocode = await Location.reverseGeocodeAsync({
        latitude: coords.coords.latitude,
        longitude: coords.coords.longitude,
      })
      const detected = geocode[0]?.city || geocode[0]?.subregion || 'Your City'
      setDetectedCity(detected)
      setCity(detected, `${coords.coords.latitude},${coords.coords.longitude}`)

      proceed(detected)
    } catch {
      Alert.alert('Error', 'Could not detect location. Enter city manually.')
    } finally {
      setLocLoading(false)
    }
  }

  function proceed(cityName?: string) {
    const finalCity = cityName || city.trim()
    if (finalCity) setCity(finalCity, finalCity)
    router.push({
      pathname: '/(auth)/documents',
      params: { role },
    })
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.step}>4 of 5</Text>
          <Text style={styles.title}>{t('location_title')}</Text>
          <Text style={styles.subtitle}>{t('location_subtitle')}</Text>
        </View>

        {/* Illustration */}
        <View style={styles.illustration}>
          <Text style={styles.mapEmoji}>📍</Text>
        </View>

        {/* Why */}
        <View style={styles.whyCard}>
          <Text style={styles.whyIcon}>ℹ️</Text>
          <Text style={styles.whyText}>{t('location_why')}</Text>
        </View>

        {/* Allow location button */}
        <Button
          label={t('btn_enable_location')}
          onPress={requestLocation}
          loading={locLoading}
          size="lg"
          style={styles.locBtn}
        />

        {/* Divider */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>ya</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Manual city input */}
        <Text style={styles.manualLabel}>{t('location_manual_title')}</Text>
        <Input
          label={t('location_city_label')}
          placeholder={t('location_city_placeholder')}
          value={city}
          onChangeText={setManualCity}
        />

        {/* Skip or continue */}
        <Button
          label={city.trim() ? t('btn_continue') : t('btn_skip')}
          onPress={() => proceed()}
          variant={city.trim() ? 'primary' : 'outline'}
          size="lg"
          style={styles.cta}
        />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: Colors.background },
  container:     { padding: 24, minWidth: 360, paddingBottom: 40 },
  header:        { marginBottom: 28 },
  step:          { fontSize: 12, color: Colors.textTertiary, fontWeight: '600', marginBottom: 8 },
  title:         { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  subtitle:      { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  illustration:  { alignItems: 'center', marginBottom: 24 },
  mapEmoji:      { fontSize: 72 },
  whyCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: '#EEF1F6', borderRadius: Radii.lg,
    padding: 14, marginBottom: 24,
  },
  whyIcon:       { fontSize: 16 },
  whyText:       { flex: 1, fontSize: 13, color: Colors.textSecondary, lineHeight: 18 },
  locBtn:        { marginBottom: 24 },
  divider:       { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  dividerLine:   { flex: 1, height: 1, backgroundColor: Colors.border },
  dividerText:   { fontSize: 13, color: Colors.textSecondary },
  manualLabel:   { fontSize: 14, color: Colors.textSecondary, marginBottom: 8 },
  cta:           { marginTop: 8 },
})
