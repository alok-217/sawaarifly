import React from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { Colors, Radii } from '../../../../shared/constants/theme'
import { useAppTranslation } from '../hooks/useAppTranslation'

interface PriceSummaryProps {
  base_amount: number
  delivery_fee: number
  gst_amount: number
  deposit_amount: number
  coupon_discount?: number
  total_amount: number
  currencyInPaisa?: boolean
}

function formatAmount(value: number, inPaisa: boolean): string {
  const rupees = inPaisa ? Math.round(value / 100) : Math.round(value)
  return `₹${rupees.toLocaleString('en-IN')}`
}

const PriceSummary = React.memo(function PriceSummary({
  base_amount,
  delivery_fee,
  gst_amount,
  deposit_amount,
  coupon_discount = 0,
  total_amount,
  currencyInPaisa = true,
}: PriceSummaryProps) {
  const { t } = useAppTranslation()

  const fmt = (v: number): string => formatAmount(v, currencyInPaisa)

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t('price_summary_title')}</Text>

      <Row label={t('price_base_rent')} value={fmt(base_amount)} />
      {delivery_fee > 0 ? (
        <Row label={t('price_delivery_fee')} value={fmt(delivery_fee)} />
      ) : null}
      <Row label={t('price_gst')} value={fmt(gst_amount)} />
      {coupon_discount > 0 ? (
        <Row
          label={t('price_coupon_discount')}
          value={`- ${fmt(coupon_discount)}`}
          valueStyle={{ color: Colors.success }}
        />
      ) : null}
      <Row label={t('price_deposit')} value={fmt(deposit_amount)} />

      <View style={styles.divider} />

      <Row label={t('price_total')} value={fmt(total_amount)} bold />

      <Text style={styles.note}>{t('price_deposit_note')}</Text>
    </View>
  )
})

function Row({
  label,
  value,
  bold = false,
  valueStyle,
}: {
  label: string
  value: string
  bold?: boolean
  valueStyle?: { color?: string }
}) {
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, bold && styles.rowLabelBold]}>{label}</Text>
      <Text style={[styles.rowValue, bold && styles.rowValueBold, valueStyle]}>{value}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: Radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
  },
  rowLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  rowLabelBold: {
    color: Colors.text,
    fontWeight: '700',
    fontSize: 14,
  },
  rowValue: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '600',
  },
  rowValueBold: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 8,
  },
  note: {
    fontSize: 11,
    color: Colors.textTertiary,
    marginTop: 8,
    fontStyle: 'italic',
  },
})

export default PriceSummary
