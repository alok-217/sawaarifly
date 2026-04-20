import { useState } from 'react'
import {
  View, Text, StyleSheet, SafeAreaView,
  TouchableOpacity, ScrollView, Image, Alert,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as ImagePickerLib from 'expo-image-picker'
import { useAppTranslation } from '../../src/hooks/useAppTranslation'
import { Colors, Radii } from '../../../../shared/constants/theme'
import Button from '../../src/components/Button'
import { users } from '../../src/services/api'

type DocType = 'aadhaar_front' | 'aadhaar_back' | 'pan'

interface DocItem {
  type:     DocType
  titleKey: 'kyc_aadhaar_title' | 'kyc_pan_title'
  descKey:  'kyc_aadhaar_desc'  | 'kyc_pan_desc'
  icon:     string
  required: boolean
}

const DOCS: DocItem[] = [
  { type: 'aadhaar_front', titleKey: 'kyc_aadhaar_title', descKey: 'kyc_aadhaar_desc', icon: '🪪', required: true },
  { type: 'aadhaar_back',  titleKey: 'kyc_aadhaar_title', descKey: 'kyc_aadhaar_desc', icon: '🪪', required: true },
  { type: 'pan',           titleKey: 'kyc_pan_title',     descKey: 'kyc_pan_desc',     icon: '💳', required: false },
]

export default function DocumentsScreen() {
  const { t } = useAppTranslation()
  const { role } = useLocalSearchParams<{ role: string }>()

  const [photos, setPhotos]         = useState<Partial<Record<DocType, string>>>({})
  const [uploading, setUploading]   = useState<Partial<Record<DocType, boolean>>>({})
  const [submitted, setSubmitted]   = useState(false)
  const [loading, setLoading]       = useState(false)

  async function pickPhoto(docType: DocType) {
    const { status } = await ImagePickerLib.requestMediaLibraryPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Allow photo access to upload documents.')
      return
    }
    const result = await ImagePickerLib.launchImageLibraryAsync({
      mediaTypes: ImagePickerLib.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    })
    if (!result.canceled && result.assets[0]) {
      setPhotos((p) => ({ ...p, [docType]: result.assets[0].uri }))
    }
  }

  async function uploadAll() {
    setLoading(true)
    try {
      const uploads: Promise<void>[] = []

      // Upload Aadhaar (front = type AADHAAR, back merged or separate)
      if (photos.aadhaar_front) {
        const fd = new FormData()
        fd.append('file', { uri: photos.aadhaar_front, name: 'aadhaar_front.jpg', type: 'image/jpeg' } as never)
        fd.append('type', 'AADHAAR')
        uploads.push(users.uploadDocument('aadhaar', fd).then(() => undefined))
      }
      if (photos.pan) {
        const fd = new FormData()
        fd.append('file', { uri: photos.pan, name: 'pan.jpg', type: 'image/jpeg' } as never)
        fd.append('type', 'PAN')
        uploads.push(users.uploadDocument('pan', fd).then(() => undefined))
      }

      await Promise.all(uploads)
      setSubmitted(true)

      router.push({
        pathname: '/(auth)/selfie',
        params: { role },
      })
    } catch {
      Alert.alert('Upload Failed', 'Some documents failed to upload. You can retry later from your profile.')
      // Still allow continuing
      router.push({
        pathname: '/(auth)/selfie',
        params: { role },
      })
    } finally {
      setLoading(false)
    }
  }

  const hasMinimumDocs = !!photos.aadhaar_front

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.step}>5 of 6</Text>
          <Text style={styles.title}>{t('kyc_title')}</Text>
          <Text style={styles.subtitle}>{t('kyc_subtitle')}</Text>
        </View>

        {/* Doc cards */}
        <View style={styles.docList}>
          {DOCS.map((doc) => {
            const hasPhoto = !!photos[doc.type]
            const isUploading = uploading[doc.type]

            // Show aadhaar_back under same card visually — separate entries
            const label = doc.type === 'aadhaar_back' ? 'Aadhaar Back' :
                          doc.type === 'aadhaar_front' ? 'Aadhaar Front' :
                          t(doc.titleKey)

            return (
              <View key={doc.type} style={[styles.docCard, hasPhoto && styles.docCardDone]}>
                <View style={styles.docLeft}>
                  <Text style={styles.docIcon}>{doc.icon}</Text>
                  <View>
                    <Text style={styles.docLabel}>{label}</Text>
                    <Text style={styles.docDesc}>{t(doc.descKey)}</Text>
                  </View>
                </View>

                {hasPhoto ? (
                  <View style={styles.docRight}>
                    <Image source={{ uri: photos[doc.type] }} style={styles.docThumb} />
                    <TouchableOpacity onPress={() => pickPhoto(doc.type)} style={styles.retakeBtn}>
                      <Text style={styles.retakeText}>Retake</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.uploadBtn}
                    onPress={() => pickPhoto(doc.type)}
                    disabled={isUploading}
                  >
                    <Text style={styles.uploadBtnText}>{t('btn_upload')}</Text>
                  </TouchableOpacity>
                )}
              </View>
            )
          })}
        </View>

        {/* Skip note */}
        <Text style={styles.skipNote}>{t('kyc_skip_note')}</Text>

        {/* CTAs */}
        <Button
          label={hasMinimumDocs ? t('btn_continue') : t('btn_skip')}
          onPress={hasMinimumDocs ? uploadAll : () => router.push({ pathname: '/(auth)/selfie', params: { role } })}
          loading={loading}
          size="lg"
          style={styles.cta}
        />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: Colors.background },
  container:  { padding: 24, minWidth: 360, paddingBottom: 40 },
  header:     { marginBottom: 28 },
  step:       { fontSize: 12, color: Colors.textTertiary, fontWeight: '600', marginBottom: 8 },
  title:      { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  subtitle:   { fontSize: 14, color: Colors.textSecondary },
  docList:    { gap: 12, marginBottom: 16 },
  docCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.card, borderRadius: Radii.lg,
    padding: 14, borderWidth: 1.5, borderColor: Colors.border,
  },
  docCardDone:{ borderColor: Colors.success },
  docLeft:    { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  docIcon:    { fontSize: 24 },
  docLabel:   { fontSize: 14, fontWeight: '600', color: Colors.text },
  docDesc:    { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  docRight:   { alignItems: 'center', gap: 4 },
  docThumb:   { width: 48, height: 48, borderRadius: Radii.md },
  retakeBtn:  { },
  retakeText: { fontSize: 11, color: Colors.primary, fontWeight: '500' },
  uploadBtn: {
    backgroundColor: Colors.primaryXLight, borderRadius: Radii.md,
    paddingVertical: 8, paddingHorizontal: 14,
  },
  uploadBtnText:{ fontSize: 13, color: Colors.primary, fontWeight: '600' },
  skipNote:   { fontSize: 12, color: Colors.textTertiary, textAlign: 'center', lineHeight: 18, marginBottom: 20 },
  cta:        {},
})
