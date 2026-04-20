import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { useAppTranslation } from '../../src/hooks/useAppTranslation'
import { Colors, Radii } from '../../../../shared/constants/theme'
import Button from '../../src/components/Button'

const FEATURES = [
  { icon: '🚗', key: 'welcome_feature_1' },
  { icon: '🔒', key: 'welcome_feature_2' },
  { icon: '🏠', key: 'welcome_feature_3' },
] as const

export default function WelcomeScreen() {
  const { t } = useAppTranslation()

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroIllustration}>
            <Text style={styles.heroEmoji}>🛵</Text>
          </View>
          <Text style={styles.title}>{t('welcome_title')}</Text>
          <Text style={styles.subtitle}>{t('welcome_subtitle')}</Text>
        </View>

        {/* Feature pills */}
        <View style={styles.features}>
          {FEATURES.map((f) => (
            <View key={f.key} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Text style={styles.featureEmoji}>{f.icon}</Text>
              </View>
              <Text style={styles.featureText}>{t(f.key)}</Text>
            </View>
          ))}
        </View>

        {/* CTAs */}
        <View style={styles.ctas}>
          <Button
            label={t('welcome_btn_signup')}
            onPress={() => router.push('/(auth)/phone')}
            size="lg"
          />
          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => router.push('/(auth)/phone')}
          >
            <Text style={styles.loginLinkText}>{t('welcome_btn_login')}</Text>
          </TouchableOpacity>
        </View>

        {/* Language switcher */}
        <TouchableOpacity
          style={styles.langSwitch}
          onPress={() => router.back()}
        >
          <Text style={styles.langSwitchText}>🌐 Change Language</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: Colors.background },
  container:    { flex: 1, padding: 24, minWidth: 360 },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
  },
  heroIllustration: {
    width: 120, height: 120,
    borderRadius: 60,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 24,
  },
  heroEmoji:    { fontSize: 56 },
  title:        { fontSize: 26, fontWeight: '800', color: Colors.text, textAlign: 'center', marginBottom: 10 },
  subtitle: {
    fontSize: 15, color: Colors.textSecondary,
    textAlign: 'center', lineHeight: 22, paddingHorizontal: 8,
  },
  features:     { gap: 12, marginBottom: 32 },
  featureRow:   { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureIcon: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: Colors.primaryXLight,
    alignItems: 'center', justifyContent: 'center',
  },
  featureEmoji: { fontSize: 20 },
  featureText:  { fontSize: 14, color: Colors.text, fontWeight: '500', flex: 1 },
  ctas:         { gap: 12, marginBottom: 16 },
  loginLink:    { alignItems: 'center', paddingVertical: 12 },
  loginLinkText:{ fontSize: 14, color: Colors.primary, fontWeight: '600' },
  langSwitch:   { alignItems: 'center', paddingBottom: 8 },
  langSwitchText:{ fontSize: 12, color: Colors.textSecondary },
})

