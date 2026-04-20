import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { PrismaService } from '../../config/prisma.service'
import { CreateBookingDto } from './dto/create-booking.dto'
import { ExtendBookingDto } from './dto/extend-booking.dto'
import { QuoteBookingDto } from './dto/quote-booking.dto'
import { PricingService } from './pricing.service'
import { BookingStatus, PaymentStatus, PickupMethod, VehicleStatus } from '@prisma/client'
import { customAlphabet } from 'nanoid'

const nanoid = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 8)

@Injectable()
export class BookingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly pricing: PricingService,
  ) {}

  async quote(dto: QuoteBookingDto) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: dto.vehicle_id },
    })
    if (!vehicle) throw new NotFoundException('Vehicle not found')

    return this.pricing.calculate({
      start_at: new Date(dto.start_at),
      end_at: new Date(dto.end_at),
      price_per_hour: Number(vehicle.price_per_hour),
      price_per_day: Number(vehicle.price_per_day),
      price_per_week: Number(vehicle.price_per_week),
      deposit_amount: Number(vehicle.deposit_amount),
      with_delivery: dto.with_delivery,
    })
  }

  async createBooking(kiraydaarId: string, dto: CreateBookingDto) {
    const vehicle = await this.prisma.vehicle.findUnique({
      where: { id: dto.vehicle_id },
    })
    if (!vehicle) throw new NotFoundException('Vehicle not found')
    if (vehicle.status !== VehicleStatus.ACTIVE) {
      throw new HttpException(
        { success: false, error: 'Vehicle is not available', code: 'VEHICLE_NOT_ACTIVE' },
        HttpStatus.BAD_REQUEST,
      )
    }
    if (vehicle.maalik_id === kiraydaarId) {
      throw new HttpException(
        { success: false, error: 'You cannot book your own vehicle', code: 'OWN_VEHICLE' },
        HttpStatus.BAD_REQUEST,
      )
    }

    const start = new Date(dto.start_at)
    const end = new Date(dto.end_at)
    if (end <= start) {
      throw new HttpException(
        { success: false, error: 'End time must be after start time', code: 'INVALID_RANGE' },
        HttpStatus.BAD_REQUEST,
      )
    }

    // Overlap check
    const conflict = await this.prisma.booking.findFirst({
      where: {
        vehicle_id: dto.vehicle_id,
        status: { in: [BookingStatus.REQUESTED, BookingStatus.ACCEPTED, BookingStatus.ACTIVE] },
        AND: [{ start_at: { lt: end } }, { end_at: { gt: start } }],
      },
    })
    if (conflict) {
      throw new HttpException(
        { success: false, error: 'Vehicle is not available for these dates', code: 'BOOKING_CONFLICT' },
        HttpStatus.CONFLICT,
      )
    }

    const isDelivery = dto.pickup_method === PickupMethod.DELIVERY
    const breakdown = this.pricing.calculate({
      start_at: start,
      end_at: end,
      price_per_hour: Number(vehicle.price_per_hour),
      price_per_day: Number(vehicle.price_per_day),
      price_per_week: Number(vehicle.price_per_week),
      deposit_amount: Number(vehicle.deposit_amount),
      with_delivery: isDelivery,
    })

    return this.prisma.booking.create({
      data: {
        vehicle_id: dto.vehicle_id,
        kiraydaar_id: kiraydaarId,
        maalik_id: vehicle.maalik_id,
        start_at: start,
        end_at: end,
        pickup_method: dto.pickup_method || PickupMethod.SELF_PICKUP,
        base_amount: breakdown.base_amount,
        delivery_fee: breakdown.delivery_fee,
        gst_amount: breakdown.gst_amount,
        deposit_amount: breakdown.deposit_amount,
        total_amount: breakdown.total_amount,
        status: BookingStatus.REQUESTED,
        payment_status: PaymentStatus.PENDING,
        booking_code: nanoid(),
      },
    })
  }

  async getBookingById(id: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        vehicle: true,
        kiraydaar: { select: { id: true, name: true, photo_url: true, phone: true, trust_score: true } },
        maalik: { select: { id: true, name: true, photo_url: true, phone: true, trust_score: true } },
        inspections: true,
        payments: true,
        reviews: true,
      },
    })
    if (!booking) throw new NotFoundException('Booking not found')
    if (booking.kiraydaar_id !== userId && booking.maalik_id !== userId) {
      throw new ForbiddenException('You do not have access to this booking')
    }
    return booking
  }

  async listForUser(userId: string, role: 'kiraydaar' | 'maalik') {
    return this.prisma.booking.findMany({
      where: role === 'kiraydaar' ? { kiraydaar_id: userId } : { maalik_id: userId },
      orderBy: { created_at: 'desc' },
      include: {
        vehicle: { select: { id: true, brand: true, model: true, photos: true, reg_number: true } },
        kiraydaar: { select: { id: true, name: true, photo_url: true } },
        maalik: { select: { id: true, name: true, photo_url: true } },
      },
    })
  }

  async acceptBooking(id: string, maalikId: string) {
    const booking = await this.ensureMaalikOwns(id, maalikId)
    if (booking.status !== BookingStatus.REQUESTED) {
      throw new HttpException(
        { success: false, error: 'Booking cannot be accepted in its current state', code: 'INVALID_STATE' },
        HttpStatus.BAD_REQUEST,
      )
    }
    return this.prisma.booking.update({ where: { id }, data: { status: BookingStatus.ACCEPTED } })
  }

  async rejectBooking(id: string, maalikId: string, reason?: string) {
    const booking = await this.ensureMaalikOwns(id, maalikId)
    if (booking.status !== BookingStatus.REQUESTED) {
      throw new HttpException(
        { success: false, error: 'Booking cannot be rejected in its current state', code: 'INVALID_STATE' },
        HttpStatus.BAD_REQUEST,
      )
    }
    return this.prisma.booking.update({ where: { id }, data: { status: BookingStatus.CANCELLED } })
  }

  async startBooking(id: string, maalikId: string) {
    const booking = await this.ensureMaalikOwns(id, maalikId)
    if (booking.status !== BookingStatus.ACCEPTED) {
      throw new HttpException(
        { success: false, error: 'Booking must be ACCEPTED to start', code: 'INVALID_STATE' },
        HttpStatus.BAD_REQUEST,
      )
    }
    if (booking.payment_status !== PaymentStatus.PAID) {
      throw new HttpException(
        { success: false, error: 'Payment must be completed before starting', code: 'PAYMENT_PENDING' },
        HttpStatus.BAD_REQUEST,
      )
    }
    return this.prisma.booking.update({ where: { id }, data: { status: BookingStatus.ACTIVE } })
  }

  async completeBooking(id: string, maalikId: string) {
    const booking = await this.ensureMaalikOwns(id, maalikId)
    if (booking.status !== BookingStatus.ACTIVE) {
      throw new HttpException(
        { success: false, error: 'Booking must be ACTIVE to complete', code: 'INVALID_STATE' },
        HttpStatus.BAD_REQUEST,
      )
    }
    return this.prisma.booking.update({ where: { id }, data: { status: BookingStatus.COMPLETED } })
  }

  async cancelBooking(id: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id } })
    if (!booking) throw new NotFoundException('Booking not found')
    if (booking.kiraydaar_id !== userId && booking.maalik_id !== userId) {
      throw new ForbiddenException('You cannot cancel this booking')
    }
    if ([BookingStatus.COMPLETED, BookingStatus.CANCELLED].includes(booking.status)) {
      throw new HttpException(
        { success: false, error: 'Booking already finalized', code: 'INVALID_STATE' },
        HttpStatus.BAD_REQUEST,
      )
    }
    return this.prisma.booking.update({ where: { id }, data: { status: BookingStatus.CANCELLED } })
  }

  async extendBooking(id: string, userId: string, dto: ExtendBookingDto) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { vehicle: true },
    })
    if (!booking) throw new NotFoundException('Booking not found')
    if (booking.kiraydaar_id !== userId) {
      throw new ForbiddenException('Only the renter can extend')
    }
    if (booking.status !== BookingStatus.ACTIVE) {
      throw new HttpException(
        { success: false, error: 'Only ACTIVE bookings can be extended', code: 'INVALID_STATE' },
        HttpStatus.BAD_REQUEST,
      )
    }
    const newEnd = new Date(dto.new_end_at)
    if (newEnd <= booking.end_at) {
      throw new HttpException(
        { success: false, error: 'New end must be after current end', code: 'INVALID_RANGE' },
        HttpStatus.BAD_REQUEST,
      )
    }

    // Check no future booking conflict
    const conflict = await this.prisma.booking.findFirst({
      where: {
        vehicle_id: booking.vehicle_id,
        id: { not: id },
        status: { in: [BookingStatus.REQUESTED, BookingStatus.ACCEPTED, BookingStatus.ACTIVE] },
        start_at: { lt: newEnd, gte: booking.end_at },
      },
    })
    if (conflict) {
      throw new HttpException(
        { success: false, error: 'Another booking conflicts with the extension', code: 'BOOKING_CONFLICT' },
        HttpStatus.CONFLICT,
      )
    }

    const breakdown = this.pricing.calculate({
      start_at: booking.start_at,
      end_at: newEnd,
      price_per_hour: Number(booking.vehicle.price_per_hour),
      price_per_day: Number(booking.vehicle.price_per_day),
      price_per_week: Number(booking.vehicle.price_per_week),
      deposit_amount: Number(booking.vehicle.deposit_amount),
      with_delivery: booking.pickup_method === PickupMethod.DELIVERY,
    })

    return this.prisma.booking.update({
      where: { id },
      data: {
        end_at: newEnd,
        base_amount: breakdown.base_amount,
        gst_amount: breakdown.gst_amount,
        total_amount: breakdown.total_amount,
      },
    })
  }

  private async ensureMaalikOwns(bookingId: string, maalikId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } })
    if (!booking) throw new NotFoundException('Booking not found')
    if (booking.maalik_id !== maalikId) {
      throw new ForbiddenException('You do not own this booking')
    }
    return booking
  }
}
