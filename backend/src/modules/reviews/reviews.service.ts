import {
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { PrismaService } from '../../config/prisma.service'
import { CreateReviewDto } from './dto/create-review.dto'
import { BookingStatus, ReviewRole } from '@prisma/client'

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async createReview(reviewerId: string, dto: CreateReviewDto) {
    const booking = await this.prisma.booking.findUnique({ where: { id: dto.booking_id } })
    if (!booking) throw new NotFoundException('Booking not found')

    if (booking.status !== BookingStatus.COMPLETED) {
      throw new HttpException(
        { success: false, error: 'Booking must be completed before review', code: 'NOT_COMPLETED' },
        HttpStatus.BAD_REQUEST,
      )
    }

    const isKiraydaar = booking.kiraydaar_id === reviewerId
    const isMaalik = booking.maalik_id === reviewerId
    if (!isKiraydaar && !isMaalik) {
      throw new ForbiddenException('You are not part of this booking')
    }

    const expectedReviewee = isKiraydaar ? booking.maalik_id : booking.kiraydaar_id
    if (dto.reviewee_id !== expectedReviewee) {
      throw new HttpException(
        { success: false, error: 'Invalid reviewee for this booking', code: 'INVALID_REVIEWEE' },
        HttpStatus.BAD_REQUEST,
      )
    }

    const expectedRole = isKiraydaar
      ? ReviewRole.KIRAYDAAR_RATED_MAALIK
      : ReviewRole.MAALIK_RATED_KIRAYDAAR
    if (dto.role !== expectedRole) {
      throw new HttpException(
        { success: false, error: 'Role does not match reviewer', code: 'INVALID_ROLE' },
        HttpStatus.BAD_REQUEST,
      )
    }

    const existing = await this.prisma.review.findUnique({
      where: { booking_id_reviewer_id: { booking_id: dto.booking_id, reviewer_id: reviewerId } },
    })
    if (existing) {
      throw new HttpException(
        { success: false, error: 'You have already reviewed this booking', code: 'DUPLICATE_REVIEW' },
        HttpStatus.CONFLICT,
      )
    }

    const review = await this.prisma.review.create({
      data: {
        booking_id: dto.booking_id,
        reviewer_id: reviewerId,
        reviewee_id: dto.reviewee_id,
        role: dto.role,
        rating: dto.rating,
        text: dto.text,
        photos: dto.photos ?? [],
      },
    })

    // Recompute trust_score for the reviewee (avg rating scaled to 0-100)
    const agg = await this.prisma.review.aggregate({
      where: { reviewee_id: dto.reviewee_id },
      _avg: { rating: true },
    })
    const avg = Number(agg._avg.rating ?? 0)
    // trust_score Int 0-100 (derived from 5-star avg scaled by 20)
    const trust_score = Math.round(avg * 20)
    await this.prisma.user.update({
      where: { id: dto.reviewee_id },
      data: { trust_score },
    })

    return review
  }

  async getMyReviews(userId: string) {
    return this.prisma.review.findMany({
      where: { reviewer_id: userId },
      orderBy: { id: 'desc' },
      include: {
        reviewee: { select: { id: true, name: true, photo_url: true } },
        booking: { select: { id: true, booking_code: true, vehicle_id: true } },
      },
    })
  }

  async getForUser(userId: string) {
    return this.prisma.review.findMany({
      where: { reviewee_id: userId, flagged: false },
      orderBy: { id: 'desc' },
      include: {
        reviewer: { select: { id: true, name: true, photo_url: true } },
      },
    })
  }
}
