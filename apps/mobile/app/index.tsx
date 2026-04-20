import { View, Text, StyleSheet, TouchableOpacity } from 'react-native'
import { useAppTranslation } from '../src/hooks/useAppTranslation'
import { Colors, Radii } from '../../../shared/constants/theme'
import { FontSize } from '../src/theme/typography'
import { spacing } from '../src/theme/spacing'

export default function HomeScreen() {
  const { t, language, setLanguage } = useAppTranslation()

  return (
    <View style={styles.container}>
      <Text style={styles.brand}>SawaariFy</Text>
      <Text style={styles.tagline}>Apne shehar ki sawari, apni ungliyon pe</Text>

      <TouchableOpacity style={styles.btnPrimary}>
        <Text style={styles.btnLabel}>{t('btn_find_vehicle')}</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btnAccent}>
        <Text style={styles.btnLabel}>{t('btn_list_vehicle')}</Text>
      </TouchableOpacity>

      <View style={styles.langRow}>
        {(['en', 'hi', 'hng'] as const).map((lang) => (
          <TouchableOpacity
            key={lang}
            style={[styles.langBtn, language === lang && styles.langBtnActive]}
            onPress={() => setLanguage(lang)}
          >
            <Text style={[styles.langLabel, language === lang && styles.langLabelActive]}>
              {lang.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    padding: spacing[6],
    minWidth: 360,
  },
  brand: {
    fontSize: FontSize['2xl'],
    fontWeight: 'bold',
    color: Colors.primary,
    marginBottom: spacing[1],
  },
  tagline: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing[8],
  },
  btnPrimary: {
    backgroundColor: Colors.primary,
    borderRadius: Radii.md,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[8],
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing[3],
  },
  btnAccent: {
    backgroundColor: Colors.accent,
    borderRadius: Radii.md,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[8],
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing[8],
  },
  btnLabel: {
    color: Colors.surface,
    fontSize: FontSize.base,
    fontWeight: '600',
  },
  langRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  langBtn: {
    paddingVertical: spacing[1],
    paddingHorizontal: spacing[3],
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Colors.textSecondary,
  },
  langBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  langLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  langLabelActive: {
    color: Colors.surface,
  },
})
