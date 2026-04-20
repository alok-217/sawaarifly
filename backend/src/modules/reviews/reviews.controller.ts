import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common'
import { ReviewsService } from './reviews.service'
import { CreateReviewDto } from './dto/create-review.dto'
import { JwtAuthGuard } from '../common/guards/jwt.guard'
import { CurrentUser } from '../common/decorators/user.decorator'
import { Public } from '../common/decorators/public.decorator'

@Controller('reviews')
@UseGuards(JwtAuthGuard)
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Post()
  async create(@CurrentUser('sub') userId: string, @Body() dto: CreateReviewDto) {
    return this.reviewsService.createReview(userId, dto)
  }

  @Get('mine')
  async mine(@CurrentUser('sub') userId: string) {
    return this.reviewsService.getMyReviews(userId)
  }

  @Public()
  @Get('user/:id')
  async forUser(@Param('id') id: string) {
    return this.reviewsService.getForUser(id)
  }
}
