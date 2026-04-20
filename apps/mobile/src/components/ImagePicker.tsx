import React, { useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native'
import { Colors, Radii } from '../../../../shared/constants/theme'
import { useAppTranslation } from '../hooks/useAppTranslation'

export interface PickedImage {
  uri: string
  fileName?: string
  mimeType?: string
}

interface ImagePickerProps {
  label: string
  value?: string
  onPick: (image: PickedImage) => void | Promise<void>
  aspect?: [number, number]
  uploading?: boolean
  hint?: string
}

const ImagePickerComp = React.memo(function ImagePickerComp({
  label,
  value,
  onPick,
  aspect,
  uploading = false,
  hint,
}: ImagePickerProps) {
  const { t } = useAppTranslation()
  const [busy, setBusy] = useState(false)

  async function pickFrom(source: 'camera' | 'library'): Promise<void> {
    try {
      setBusy(true)
      // Lazy-require so the app still builds if module not yet installed
      let ExpoImagePicker: typeof import('expo-image-picker') | null = null
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        ExpoImagePicker = require('expo-image-picker')
      } catch {
        ExpoImagePicker = null
      }
      if (!ExpoImagePicker) {
        Alert.alert('expo-image-picker not installed', 'TODO: add expo-image-picker')
        return
      }

      if (source === 'camera') {
        const perm = await ExpoImagePicker.requestCameraPermissionsAsync()
        if (!perm.granted) {
          Alert.alert(t('err_camera_denied'))
          return
        }
        const res = await ExpoImagePicker.launchCameraAsync({
          quality: 0.7,
          allowsEditing: true,
          aspect,
        })
        if (!res.canceled && res.assets[0]) {
          const a = res.assets[0]
          await onPick({ uri: a.uri, fileName: a.fileName ?? undefined, mimeType: a.mimeType ?? undefined })
        }
      } else {
        const perm = await ExpoImagePicker.requestMediaLibraryPermissionsAsync()
        if (!perm.granted) {
          Alert.alert(t('err_camera_denied'))
          return
        }
        const res = await ExpoImagePicker.launchImageLibraryAsync({
          quality: 0.7,
          allowsEditing: true,
          aspect,
        })
        if (!res.canceled && res.assets[0]) {
          const a = res.assets[0]
          await onPick({ uri: a.uri, fileName: a.fileName ?? undefined, mimeType: a.mimeType ?? undefined })
        }
      }
    } finally {
      setBusy(false)
    }
  }

  function showPicker(): void {
    Alert.alert(label, '', [
      { text: t('btn_take_photo'), onPress: () => pickFrom('camera') },
      { text: t('btn_choose_gallery'), onPress: () => pickFrom('library') },
      { text: t('btn_cancel'), style: 'cancel' },
    ])
  }

  const isBusy = busy || uploading

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={styles.pickBox}
        onPress={showPicker}
        activeOpacity={0.8}
        disabled={isBusy}
      >
        {isBusy ? (
          <ActivityIndicator color={Colors.primary} />
        ) : value ? (
          <Image source={{ uri: value }} style={styles.preview} resizeMode="cover" />
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📷</Text>
            <Text style={styles.emptyText}>{t('btn_upload')}</Text>
          </View>
        )}
      </TouchableOpacity>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  )
})

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 6,
  },
  pickBox: {
    height: 140,
    borderRadius: Radii.lg,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    backgroundColor: Colors.input,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  preview: {
    width: '100%',
    height: '100%',
  },
  empty: {
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  hint: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginTop: 4,
  },
})

export default ImagePickerComp
