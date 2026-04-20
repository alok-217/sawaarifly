import { Injectable } from '@nestjs/common'
import { PrismaService } from '../../config/prisma.service'
import { SearchVehicleDto } from './dto/search-vehicle.dto'
import { Prisma } from '@prisma/client'

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async search(dto: SearchVehicleDto) {
    const radius = (dto.radius_km || 10) * 1000 // Convert km to meters
    const limit = dto.limit || 20
    const offset = (dto.page || 0) * limit

    // Build ORDER BY clause based on sort_by
    let orderByClause: string
    switch (dto.sort_by) {
      case 'cheapest':
        orderByClause = 'v.price_per_day ASC'
        break
      case 'top_rated':
        orderByClause = 'v.price_per_day ASC' // Fallback to price since rating not in schema yet
        break
      case 'most_booked':
        orderByClause = 'v.price_per_day ASC' // Fallback; bookings count subquery would be complex
        break
      case 'nearest':
      default:
        orderByClause = 'distance_km ASC'
        break
    }

    // Build additional WHERE clauses
    const conditions: string[] = [
      `v.status = 'ACTIVE'`,
      `ST_DWithin(
        ST_SetSRID(ST_MakePoint(v.location_lng, v.location_lat), 4326)::geography,
        ST_SetSRID(ST_MakePoint(${dto.lng}, ${dto.lat}), 4326)::geography,
        ${radius}
      )`,
    ]

    if (dto.category) {
      conditions.push(`v.category = '${dto.category}'`)
    }

    if (dto.brand) {
      conditions.push(`LOWER(v.brand) = LOWER('${dto.brand.replace(/'/g, "''")}')`)
    }

    if (dto.fuel) {
      conditions.push(`v.fuel = '${dto.fuel}'`)
    }

    if (dto.transmission) {
      conditions.push(`v.transmission = '${dto.transmission}'`)
    }

    if (dto.min_price !== undefined) {
      conditions.push(`v.price_per_day >= ${dto.min_price}`)
    }

    if (dto.max_price !== undefined) {
      conditions.push(`v.price_per_day <= ${dto.max_price}`)
    }

    const whereClause = conditions.join(' AND ')

    const vehicles = await this.prisma.$queryRaw<any[]>(
      Prisma.sql`
        SELECT
          v.id,
          v.maalik_id,
          v.category,
          v.brand,
          v.model,
          v.year,
          v.fuel,
          v.transmission,
          v.photos,
          v.price_per_hour,
          v.price_per_day,
          v.price_per_week,
          v.deposit_amount,
          v.location_lat,
          v.location_lng,
          v.pincode,
          v.city,
          v.service_radius_km,
          v.allows_delivery,
          v.status,
          ROUND(
            (ST_Distance(
              ST_SetSRID(ST_MakePoint(v.location_lng, v.location_lat), 4326)::geography,
              ST_SetSRID(ST_MakePoint(${dto.lng}, ${dto.lat}), 4326)::geography
            ) / 1000)::numeric,
            2
          ) AS distance_km,
          u.name AS maalik_name,
          u.photo_url AS maalik_photo,
          u.trust_score AS maalik_trust_score,
          u.kyc_status AS maalik_kyc_status
        FROM vehicles v
        INNER JOIN users u ON u.id = v.maalik_id
        WHERE
          v.status = 'ACTIVE'
          AND ST_DWithin(
            ST_SetSRID(ST_MakePoint(v.location_lng, v.location_lat), 4326)::geography,
            ST_SetSRID(ST_MakePoint(${dto.lng}, ${dto.lat}), 4326)::geography,
            ${radius}
          )
          ${dto.category ? Prisma.sql`AND v.category = ${dto.category}::"VehicleCategory"` : Prisma.empty}
          ${dto.brand ? Prisma.sql`AND LOWER(v.brand) = LOWER(${dto.brand})` : Prisma.empty}
          ${dto.fuel ? Prisma.sql`AND v.fuel = ${dto.fuel}::"FuelType"` : Prisma.empty}
          ${dto.transmission ? Prisma.sql`AND v.transmission = ${dto.transmission}::"Transmission"` : Prisma.empty}
          ${dto.min_price !== undefined ? Prisma.sql`AND v.price_per_day >= ${dto.min_price}` : Prisma.empty}
          ${dto.max_price !== undefined ? Prisma.sql`AND v.price_per_day <= ${dto.max_price}` : Prisma.empty}
        ORDER BY distance_km ASC
        LIMIT ${limit} OFFSET ${offset}
      `,
    )

    // Count total for pagination
    const countResult = await this.prisma.$queryRaw<[{ count: bigint }]>(
      Prisma.sql`
        SELECT COUNT(*) as count
        FROM vehicles v
        WHERE
          v.status = 'ACTIVE'
          AND ST_DWithin(
            ST_SetSRID(ST_MakePoint(v.location_lng, v.location_lat), 4326)::geography,
            ST_SetSRID(ST_MakePoint(${dto.lng}, ${dto.lat}), 4326)::geography,
            ${radius}
          )
          ${dto.category ? Prisma.sql`AND v.category = ${dto.category}::"VehicleCategory"` : Prisma.empty}
          ${dto.brand ? Prisma.sql`AND LOWER(v.brand) = LOWER(${dto.brand})` : Prisma.empty}
          ${dto.fuel ? Prisma.sql`AND v.fuel = ${dto.fuel}::"FuelType"` : Prisma.empty}
          ${dto.transmission ? Prisma.sql`AND v.transmission = ${dto.transmission}::"Transmission"` : Prisma.empty}
          ${dto.min_price !== undefined ? Prisma.sql`AND v.price_per_day >= ${dto.min_price}` : Prisma.empty}
          ${dto.max_price !== undefined ? Prisma.sql`AND v.price_per_day <= ${dto.max_price}` : Prisma.empty}
      `,
    )

    const total = Number(countResult[0]?.count || 0)

    return {
      data: vehicles,
      pagination: {
        total,
        page: dto.page || 0,
        limit,
        pages: Math.ceil(total / limit),
      },
    }
  }
}
