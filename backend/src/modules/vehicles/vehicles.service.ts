import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  HttpException,
  HttpStatus,
} from '@nestjs/common'
import { PrismaService } from '../../config/prisma.service'
import { CreateVehicleDto } from './dto/create-vehicle.dto'
import { UpdateVehicleDto } from './dto/update-vehicle.dto'
import { VehicleStatus } from '@prisma/client'

@Injectable()
export class VehiclesService {
  constructor(private readonly prisma: PrismaService) {}

  async createVehicle(maalikId: string, dto: CreateVehicleDto) {
    // Check for duplicate reg number
    const existing = await this.prisma.vehicle.findUnique({
      where: { reg_number: dto.reg_number },
    })

    if (existing) {
      throw new HttpException(
        {
          success: false,
          error: 'A vehicle with this registration number already exists.',
          code: 'REG_NUMBER_EXISTS',
        },
        HttpStatus.CONFLICT,
      )
    }

    return this.prisma.vehicle.create({
      data: {
        maalik_id: maalikId,
        category: dto.category,
        brand: dto.brand,
        model: dto.model,
        year: dto.year,
        fuel: dto.fuel,
        transmission: dto.transmission,
        reg_number: dto.reg_number.toUpperCase(),
        insurance_expiry: new Date(dto.insurance_expiry),
        puc_expiry: new Date(dto.puc_expiry),
        photos: dto.photos,
        price_per_hour: dto.price_per_hour !== undefined ? dto.price_per_hour : 0,
        price_per_day: dto.price_per_day !== undefined ? dto.price_per_day : 0,
        price_per_week: dto.price_per_week !== undefined ? dto.price_per_week : 0,
        deposit_amount: dto.deposit_amount,
        location_lat: dto.location_lat,
        location_lng: dto.location_lng,
        pincode: dto.pincode,
        city: dto.city,
        service_radius_km: dto.service_radius_km || 10,
        allows_delivery: dto.allows_delivery || false,
        status: VehicleStatus.DRAFT,
      },
    })
  }

  async updateVehicle(id: string, maalikId: string, dto: UpdateVehicleDto) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id } })

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found')
    }

    if (vehicle.maalik_id !== maalikId) {
      throw new ForbiddenException('You do not have permission to update this vehicle')
    }

    const updateData: any = {}
    if (dto.category !== undefined) updateData.category = dto.category
    if (dto.brand !== undefined) updateData.brand = dto.brand
    if (dto.model !== undefined) updateData.model = dto.model
    if (dto.year !== undefined) updateData.year = dto.year
    if (dto.fuel !== undefined) updateData.fuel = dto.fuel
    if (dto.transmission !== undefined) updateData.transmission = dto.transmission
    if (dto.reg_number !== undefined) updateData.reg_number = dto.reg_number.toUpperCase()
    if (dto.insurance_expiry !== undefined) updateData.insurance_expiry = new Date(dto.insurance_expiry)
    if (dto.puc_expiry !== undefined) updateData.puc_expiry = new Date(dto.puc_expiry)
    if (dto.photos !== undefined) updateData.photos = dto.photos
    if (dto.price_per_hour !== undefined) updateData.price_per_hour = dto.price_per_hour
    if (dto.price_per_day !== undefined) updateData.price_per_day = dto.price_per_day
    if (dto.price_per_week !== undefined) updateData.price_per_week = dto.price_per_week
    if (dto.deposit_amount !== undefined) updateData.deposit_amount = dto.deposit_amount
    if (dto.location_lat !== undefined) updateData.location_lat = dto.location_lat
    if (dto.location_lng !== undefined) updateData.location_lng = dto.location_lng
    if (dto.pincode !== undefined) updateData.pincode = dto.pincode
    if (dto.city !== undefined) updateData.city = dto.city
    if (dto.service_radius_km !== undefined) updateData.service_radius_km = dto.service_radius_km
    if (dto.allows_delivery !== undefined) updateData.allows_delivery = dto.allows_delivery
    if (dto.vehicle_condition_notes !== undefined) updateData.vehicle_condition_notes = dto.vehicle_condition_notes
    if (dto.features !== undefined) updateData.features = dto.features

    return this.prisma.vehicle.update({
      where: { id },
      data: updateData,
    })
  }

  async deleteVehicle(id: string, maalikId: string) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id } })

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found')
    }

    if (vehicle.maalik_id !== maalikId) {
      throw new ForbiddenException('You do not have permission to delete this vehicle')
    }

    // Soft delete: set status to SUSPENDED
    return this.prisma.vehicle.update({
      where: { id },
      data: { status: VehicleStatus.SUSPENDED },
    })
  }

  async getVehicleById(id: string) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id },
      include: {
        maalik: {
          select: {
            id: true,
            name: true,
            photo_url: true,
            trust_score: true,
            kyc_status: true,
            current_city: true,
            created_at: true,
          },
        },
      },
    })

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found')
    }

    return vehicle
  }

  async getMyVehicles(maalikId: string) {
    return this.prisma.vehicle.findMany({
      where: { maalik_id: maalikId },
      orderBy: { status: 'asc' },
    })
  }

  async updateVehicleStatus(id: string, maalikId: string, status: VehicleStatus) {
    const vehicle = await this.prisma.vehicle.findUnique({ where: { id } })

    if (!vehicle) {
      throw new NotFoundException('Vehicle not found')
    }

    if (vehicle.maalik_id !== maalikId) {
      throw new ForbiddenException('You do not have permission to update this vehicle')
    }

    // Cannot directly set to ACTIVE (requires admin approval) unless already ACTIVE/PAUSED
    if (status === VehicleStatus.ACTIVE && vehicle.status === VehicleStatus.DRAFT) {
      throw new HttpException(
        {
          success: false,
          error: 'Vehicle must be approved by admin before it can be set to ACTIVE.',
          code: 'VEHICLE_NOT_APPROVED',
        },
        HttpStatus.BAD_REQUEST,
      )
    }

    return this.prisma.vehicle.update({
      where: { id },
      data: { status },
    })
  }
}
