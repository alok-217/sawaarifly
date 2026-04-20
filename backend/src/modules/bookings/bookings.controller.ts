import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common'
import { BookingsService } from './bookings.service'
import { CreateBookingDto } from './dto/create-booking.dto'
import { ExtendBookingDto } from './dto/extend-booking.dto'
import { QuoteBookingDto } from './dto/quote-booking.dto'
import { JwtAuthGuard } from '../common/guards/jwt.guard'
import { CurrentUser } from '../common/decorators/user.decorator'

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @Post('quote')
  async quote(@Body() dto: QuoteBookingDto) {
    return this.bookingsService.quote(dto)
  }

  @Post()
  async create(@CurrentUser('sub') userId: string, @Body() dto: CreateBookingDto) {
    return this.bookingsService.createBooking(userId, dto)
  }

  @Get()
  async list(
    @CurrentUser('sub') userId: string,
    @Query('role') role: 'kiraydaar' | 'maalik' = 'kiraydaar',
  ) {
    return this.bookingsService.listForUser(userId, role)
  }

  @Get(':id')
  async getById(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.bookingsService.getBookingById(id, userId)
  }

  @Patch(':id/accept')
  async accept(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.bookingsService.acceptBooking(id, userId)
  }

  @Patch(':id/reject')
  async reject(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
    @Body('reason') reason?: string,
  ) {
    return this.bookingsService.rejectBooking(id, userId, reason)
  }

  @Patch(':id/start')
  async start(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.bookingsService.startBooking(id, userId)
  }

  @Patch(':id/complete')
  async complete(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.bookingsService.completeBooking(id, userId)
  }

  @Patch(':id/cancel')
  async cancel(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.bookingsService.cancelBooking(id, userId)
  }

  @Patch(':id/extend')
  async extend(
    @Param('id') id: string,
    @CurrentUser('sub') userId: string,
    @Body() dto: ExtendBookingDto,
  ) {
    return this.bookingsService.extendBooking(id, userId, dto)
  }
}
