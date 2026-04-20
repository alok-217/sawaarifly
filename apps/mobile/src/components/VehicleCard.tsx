import React from 'react'
import { View, Text, Image, TouchableOpacity, StyleSheet, ViewStyle } from 'react-native'
import { Colors, Radii, Shadows } from '../../../../shared/constants/theme'

export interface VehicleCardData {
  id: string
  brand: string
  model: string
  photos: string[]
  price_per_day: number
  price_per_hour: number
  rating: number
  review_count?: number
  category: 'scooty' | 'bike' | 'car' | 'auto' | 'ev' | 'premium'
  distance_km?: number
  city: string
  fuel: 'petrol' | 'diesel' | 'electric' | 'cng'
}

interface VehicleCardProps {
  vehicle: VehicleCardData
  onPress: (id: string) => void
  compact?: boolean
  style?: ViewStyle
}

const CATEGORY_EMOJI: Record<VehicleCardData['category'], string> = {
  scooty:  '🛵',
  bike:    '🏍️',
  car:     '🚗',
  auto:    '🛺',
  ev:      '⚡',
  premium: '🏎️',
}

const CATEGORY_LABEL: Record<VehicleCardData['category'], string> = {
  scooty:  'Scooty',
  bike:    'Bike',
  car:     'Car',
  auto:    'Auto',
  ev:      'EV',
  premium: 'Premium',
}

function formatPrice(paisa: number): string {
  const rupees = Math.round(paisa / 100)
  return `₹${rupees.toLocaleString('en-IN')}`
}

const VehicleCard = React.memo(function VehicleCard({
  vehicle,
  onPress,
  compact = false,
  style,
}: VehicleCardProps) {
  const photo = vehicle.photos?.[0]
  const emoji = CATEGORY_EMOJI[vehicle.category] ?? '🚗'
  const catLabel = CATEGORY_LABEL[vehicle.category] ?? vehicle.category

  if (compact) {
    return (
      <TouchableOpacity
        onPress={() => onPress(vehicle.id)}
        activeOpacity={0.85}
        style={[styles.compactCard, style]}
      >
        <View style={styles.compactImageWrapper}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.compactImage} resizeMode="cover" />
          ) : (
            <View style={styles.compactImagePlaceholder}>
              <Text style={styles.placeholderEmoji}>{emoji}</Text>
            </View>
          )}
          {vehicle.distance_km !== undefined && (
            <View style={styles.distanceBadge}>
              <Text style={styles.distanceBadgeText}>{vehicle.distance_km.toFixed(1)} km</Text>
            </View>
          )}
        </View>
        <View style={styles.compactInfo}>
          <Text style={styles.compactName} numberOfLines={1}>
            {vehicle.brand} {vehicle.model}
          </Text>
          <Text style={styles.compactPrice}>{formatPrice(vehicle.price_per_day)}/din</Text>
          <View style={styles.ratingRow}>
            <Text style={styles.starText}>⭐ {vehicle.rating.toFixed(1)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <TouchableOpacity
      onPress={() => onPress(vehicle.id)}
      activeOpacity={0.85}
      style={[styles.card, style]}
    >
      <View style={styles.imageWrapper}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderEmojiLg}>{emoji}</Text>
          </View>
        )}
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryBadgeText}>{emoji} {catLabel}</Text>
        </View>
        {vehicle.distance_km !== undefined && (
          <View style={styles.distanceBadgeLg}>
            <Text style={styles.distanceBadgeText}>{vehicle.distance_km.toFixed(1)} km</Text>
          </View>
        )}
      </View>

      <View style={styles.cardBody}>
        <View style={styles.topRow}>
          <Text style={styles.vehicleName} numberOfLines={1}>
            {vehicle.brand} {vehicle.model}
          </Text>
          <View style={styles.ratingPill}>
            <Text style={styles.ratingText}>⭐ {vehicle.rating.toFixed(1)}</Text>
            {vehicle.review_count !== undefined && (
              <Text style={styles.reviewCount}> ({vehicle.review_count})</Text>
            )}
          </View>
        </View>

        <Text style={styles.cityText}>{vehicle.city} · {vehicle.fuel}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.priceDay}>{formatPrice(vehicle.price_per_day)}<Text style={styles.priceSuffix}>/din</Text></Text>
          <Text style={styles.priceHour}>{formatPrice(vehicle.price_per_hour)}/ghanta</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
})

const styles = StyleSheet.create({
  // Full card
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radii.lg,
    overflow: 'hidden',
    marginBottom: 12,
    ...Shadows.sm,
  } as ViewStyle,
  imageWrapper: {
    height: 160,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    backgroundColor: Colors.primaryXLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmojiLg: { fontSize: 48 },
  categoryBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: Radii.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  categoryBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  distanceBadgeLg: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: Colors.secondary,
    borderRadius: Radii.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  distanceBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  cardBody: {
    padding: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  vehicleName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
    marginRight: 8,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text,
  },
  reviewCount: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  cityText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
  },
  priceDay: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.primary,
  },
  priceSuffix: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  priceHour: {
    fontSize: 12,
    color: Colors.textSecondary,
  },

  // Compact card
  compactCard: {
    width: 160,
    backgroundColor: Colors.card,
    borderRadius: Radii.lg,
    overflow: 'hidden',
    marginRight: 12,
    ...Shadows.sm,
  } as ViewStyle,
  compactImageWrapper: {
    height: 100,
    position: 'relative',
  },
  compactImage: {
    width: '100%',
    height: '100%',
  },
  compactImagePlaceholder: {
    flex: 1,
    backgroundColor: Colors.primaryXLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderEmoji: { fontSize: 32 },
  distanceBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: Colors.secondary,
    borderRadius: Radii.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  compactInfo: {
    padding: 8,
  },
  compactName: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 2,
  },
  compactPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  starText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
})

export default VehicleCard
