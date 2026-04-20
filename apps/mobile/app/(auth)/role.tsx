import { useState } from 'react'
import {
  View, Text, StyleSheet, SafeAreaView,
  TouchableOpacity, Alert,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useAppTranslation } from '../../src/hooks/useAppTranslation'
import { Colors, Radii } from '../../../../shared/constants/theme'
import Button from '../../src/components/Button'

type Role = 'kiraydaar' | 'maalik' | 'both'

const ROLES: { value: Role; titleKey: 'role_kiraydaar_title' | 'role_maalik_title' | 'role_both_title'; descKey: 'role_kiraydaar_desc' | 'role_maalik_desc' | 'role_both_desc'; icon: string; accent: string }[] = [
  {
    value: 'kiraydaar',
    titleKey: 'role_kiraydaar_title',
    descKey:  'role_kiraydaar_desc',
    icon: '🚗',
    accent: Colors.primary,
  },
  {
    value: 'maalik',
    titleKey: 'role_maalik_title',
    descKey:  'role_maalik_desc',
    icon: '🔑',
    accent: Colors.secondary,
  },
  {
    value: 'both',
    titleKey: 'role_both_title',
    descKey:  'role_both_desc',
    icon: '⚡',
    accent: '#2EAF6E',
  },
]

export default function RoleScreen() {
  const { t } = useAppTranslation()
  const { phone, sessionId } = useLocalSearchParams<{ phone: string; sessionId: string }>()
  const [selected, setSelected] = useState<Role | null>(null)
  const [loading, setLoading]   = useState(false)

  async function proceed() {
    if (!selected) return
    setLoading(true)
    // Navigate to profile screen with role info — actual registration
    // happens after profile completion
    router.push({
      pathname: '/(auth)/profile',
      params: { phone, sessionId, role: selected },
    })
    setLoading(false)
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.step}>2 of 5</Text>
          <Text style={styles.title}>{t('role_select_title')}</Text>
          <Text style={styles.subtitle}>{t('role_select_subtitle')}</Text>
        </View>

        {/* Role cards */}
        <View style={styles.cards}>
          {ROLES.map((r) => {
            const isSelected = selected === r.value
            return (
              <TouchableOpacity
                key={r.value}
                style={[
                  styles.card,
                  isSelected && { borderColor: r.accent, backgroundColor: `${r.accent}10` },
                ]}
                onPress={() => setSelected(r.value)}
                activeOpacity={0.8}
              >
                <View style={[styles.iconCircle, { backgroundColor: isSelected ? r.accent : Colors.primaryXLight }]}>
                  <Text style={styles.roleIcon}>{r.icon}</Text>
                </View>
                <View style={styles.cardBody}>
                  <Text style={[styles.roleTitle, isSelected && { color: r.accent }]}>
                    {t(r.titleKey)}
                  </Text>
                  <Text style={styles.roleDesc}>{t(r.descKey)}</Text>
                </View>
                <View style={[styles.radio, isSelected && { borderColor: r.accent }]}>
                  {isSelected && <View style={[styles.radioDot, { backgroundColor: r.accent }]} />}
                </View>
              </TouchableOpacity>
            )
          })}
        </View>

        {/* CTA */}
        <Button
          label={t('btn_continue')}
          onPress={proceed}
          loading={loading}
          disabled={!selected}
          size="lg"
          style={styles.cta}
        />
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: Colors.background },
  container:  { flex: 1, padding: 24, minWidth: 360 },
  header:     { marginBottom: 32 },
  step:       { fontSize: 12, color: Colors.textTertiary, fontWeight: '600', marginBottom: 8 },
  title:      { fontSize: 22, fontWeight: '700', color: Colors.text, marginBottom: 6 },
  subtitle:   { fontSize: 14, color: Colors.textSecondary, lineHeight: 20 },
  cards:      { gap: 12, flex: 1 },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.card, borderRadius: Radii.xl,
    padding: 16, borderWidth: 1.5, borderColor: Colors.border, gap: 14,
  },
  iconCircle: {
    width: 48, height: 48, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
  },
  roleIcon:   { fontSize: 22 },
  cardBody:   { flex: 1 },
  roleTitle:  { fontSize: 15, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  roleDesc:   { fontSize: 13, color: Colors.textSecondary },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  radioDot:   { width: 10, height: 10, borderRadius: 5 },
  cta:        { marginTop: 24 },
})
