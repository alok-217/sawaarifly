import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native'
import { router } from 'expo-router'
import { useAppTranslation } from '../../src/hooks/useAppTranslation'
import { Colors, Radii } from '../../../../shared/constants/theme'
import useAppStore from '../../src/store/appStore'

type Lang = 'en' | 'hi' | 'hng'

const LANGUAGES: { code: Lang; nativeLabel: string; subLabel: string; emoji: string }[] = [
  { code: 'hng', nativeLabel: 'Hinglish', subLabel: 'Roman Devanagari mix', emoji: '🇮🇳' },
  { code: 'hi',  nativeLabel: 'हिन्दी',   subLabel: 'Hindi',                emoji: '🏛️' },
  { code: 'en',  nativeLabel: 'English',  subLabel: 'English',              emoji: '🌐' },
]

export default function LanguageScreen() {
  const { t, setLanguage, language } = useAppTranslation()
  const setAppLanguage = useAppStore((s) => s.setLanguage)

  function select(lang: Lang) {
    setLanguage(lang)
    setAppLanguage(lang)
    router.replace('/(auth)/welcome')
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Logo */}
        <View style={styles.logoBlock}>
          <Text style={styles.logo}>SawaariFy</Text>
          <Text style={styles.logoSub}>🚗 🛵 🚲</Text>
        </View>

        {/* Heading */}
        <Text style={styles.title}>{t('lang_select_title')}</Text>
        <Text style={styles.subtitle}>{t('lang_select_subtitle')}</Text>

        {/* Language cards */}
        <View style={styles.cards}>
          {LANGUAGES.map((l) => (
            <TouchableOpacity
              key={l.code}
              style={[styles.card, language === l.code && styles.cardActive]}
              onPress={() => select(l.code)}
              activeOpacity={0.8}
            >
              <Text style={styles.cardEmoji}>{l.emoji}</Text>
              <View style={styles.cardText}>
                <Text style={[styles.cardLabel, language === l.code && styles.cardLabelActive]}>
                  {l.nativeLabel}
                </Text>
                <Text style={styles.cardSub}>{l.subLabel}</Text>
              </View>
              {language === l.code && (
                <View style={styles.check}>
                  <Text style={styles.checkIcon}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Tagline */}
        <Text style={styles.tagline}>Apne shehar ki sawari, apni ungliyon pe</Text>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, padding: 24, justifyContent: 'center', minWidth: 360 },
  logoBlock: { alignItems: 'center', marginBottom: 40 },
  logo:      { fontSize: 32, fontWeight: '800', color: Colors.primary, letterSpacing: -0.5 },
  logoSub:   { fontSize: 24, marginTop: 4 },
  title:     { fontSize: 22, fontWeight: '700', color: Colors.text, textAlign: 'center', marginBottom: 6 },
  subtitle:  { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', marginBottom: 32 },
  cards:     { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: Radii.lg,
    padding: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    gap: 12,
  },
  cardActive: {
    borderColor: Colors.primary,
    backgroundColor: '#EEF1F6',
  },
  cardEmoji:      { fontSize: 24 },
  cardText:       { flex: 1 },
  cardLabel:      { fontSize: 16, fontWeight: '600', color: Colors.text },
  cardLabelActive:{ color: Colors.primary },
  cardSub:        { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  check: {
    width: 24, height: 24, borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  checkIcon: { color: '#fff', fontWeight: '700', fontSize: 13 },
  tagline: {
    textAlign: 'center', marginTop: 40,
    fontSize: 12, color: Colors.textTertiary, fontStyle: 'italic',
  },
})
