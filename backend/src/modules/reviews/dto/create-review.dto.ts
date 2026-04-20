import { IsArray, IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator'
import { ReviewRole } from '@prisma/client'

export class CreateReviewDto {
  @IsString()
  booking_id!: string

  @IsString()
  reviewee_id!: string

  @IsEnum(ReviewRole)
  role!: ReviewRole

  @IsInt()
  @Min(1)
  @Max(5)
  rating!: number

  @IsOptional()
  @IsString()
  text?: string

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  photos?: string[]
}
