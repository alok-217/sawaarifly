import {
  Injectable,
  HttpException,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { ConfigService } from '@nestjs/config'
import axios from 'axios'
import { PrismaService } from '../../config/prisma.service'
import { RedisService } from '../../config/redis.service'
import { SendOtpDto } from './dto/send-otp.dto'
import { VerifyOtpDto } from './dto/verify-otp.dto'
import { RegisterDto } from './dto/register.dto'
import { Language, PrimaryRole } from '@prisma/client'

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async sendOtp(dto: SendOtpDto): Promise<{ message: string }> {
    const { phone } = dto

    // Rate limit: 3 OTPs per hour per phone
    const countKey = `otp_count:${phone}`
    const count = await this.redis.incr(countKey)

    if (count === 1) {
      // Set TTL of 3600 seconds (1 hour) on first increment
      await this.redis.expire(countKey, 3600)
    }

    if (count > 3) {
      throw new HttpException(
        {
          success: false,
          error: 'Too many OTP requests. Please try again after 1 hour.',
          code: 'OTP_RATE_LIMIT_EXCEEDED',
        },
        HttpStatus.TOO_MANY_REQUESTS,
      )
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()

    // Store OTP in Redis with 600s (10 min) TTL
    await this.redis.setex(`otp:${phone}`, 600, otp)

    const nodeEnv = this.configService.get<string>('NODE_ENV', 'development')

    if (nodeEnv === 'development' || nodeEnv === 'test') {
      // In dev, log OTP to console instead of sending SMS
      console.log(`[DEV OTP] Phone: ${phone} | OTP: ${otp}`)
    } else {
      await this.sendMsg91Otp(phone, otp)
    }

    return { message: 'OTP sent successfully' }
  }

  private async sendMsg91Otp(phone: string, otp: string): Promise<void> {
    const apiKey = this.configService.get<string>('MSG91_API_KEY')
    const templateId = this.configService.get<string>('MSG91_TEMPLATE_ID')

    try {
      await axios.post(
        'https://api.msg91.com/api/v5/otp',
        {
          template_id: templateId,
          mobile: `91${phone}`,
          otp,
        },
        {
          headers: {
            authkey: apiKey,
            'Content-Type': 'application/json',
          },
        },
      )
    } catch (err) {
      console.error('MSG91 OTP send error:', err?.response?.data || err.message)
      throw new HttpException(
        {
          success: false,
          error: 'Failed to send OTP. Please try again.',
          code: 'OTP_SEND_FAILED',
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      )
    }
  }

  async verifyOtp(
    dto: VerifyOtpDto,
  ): Promise<
    | { access_token: string; refresh_token: string; user: any }
    | { requiresRegistration: true; temp_token: string }
  > {
    const { phone, otp } = dto

    const storedOtp = await this.redis.get(`otp:${phone}`)

    if (!storedOtp) {
      throw new HttpException(
        {
          success: false,
          error: 'OTP expired or not found. Please request a new OTP.',
          code: 'OTP_EXPIRED',
        },
        HttpStatus.BAD_REQUEST,
      )
    }

    if (storedOtp !== otp) {
      throw new HttpException(
        {
          success: false,
          error: 'Invalid OTP. Please try again.',
          code: 'OTP_INVALID',
        },
        HttpStatus.BAD_REQUEST,
      )
    }

    // Delete OTP on successful verification
    await this.redis.del(`otp:${phone}`)

    // Check if user exists
    const user = await this.prisma.user.findUnique({
      where: { phone },
    })

    if (user) {
      const tokens = await this.createTokens(user.id, user.primary_role)
      return { ...tokens, user: this.sanitizeUser(user) }
    }

    // New user — return temp token for registration
    const tempToken = this.jwtService.sign(
      { phone, purpose: 'registration' },
      {
        secret: this.configService.get<string>('JWT_SECRET', 'default_jwt_secret_change_in_prod'),
        expiresIn: '15m',
      },
    )

    return { requiresRegistration: true, temp_token: tempToken }
  }

  async register(
    dto: RegisterDto,
  ): Promise<{ access_token: string; refresh_token: string; user: any }> {
    // Decode and verify temp token
    let payload: any
    try {
      payload = this.jwtService.verify(dto.temp_token, {
        secret: this.configService.get<string>('JWT_SECRET', 'default_jwt_secret_change_in_prod'),
      })
    } catch {
      throw new HttpException(
        {
          success: false,
          error: 'Invalid or expired registration token.',
          code: 'INVALID_TEMP_TOKEN',
        },
        HttpStatus.UNAUTHORIZED,
      )
    }

    if (payload.purpose !== 'registration') {
      throw new HttpException(
        {
          success: false,
          error: 'Invalid token purpose.',
          code: 'INVALID_TOKEN_PURPOSE',
        },
        HttpStatus.UNAUTHORIZED,
      )
    }

    const { phone } = payload

    // Check if user already exists
    const existing = await this.prisma.user.findUnique({ where: { phone } })
    if (existing) {
      throw new HttpException(
        {
          success: false,
          error: 'Account with this phone number already exists.',
          code: 'USER_ALREADY_EXISTS',
        },
        HttpStatus.CONFLICT,
      )
    }

    const user = await this.prisma.user.create({
      data: {
        phone,
        name: dto.name,
        primary_role: dto.primary_role,
        language: dto.language || Language.HNG,
        current_city: dto.current_city || null,
      },
    })

    const tokens = await this.createTokens(user.id, user.primary_role)
    return { ...tokens, user: this.sanitizeUser(user) }
  }

  async createTokens(
    userId: string,
    role: PrimaryRole,
  ): Promise<{ access_token: string; refresh_token: string }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { phone: true, email: true },
    })

    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)

    const is_admin = user?.email ? adminEmails.includes(user.email.toLowerCase()) : false

    const payload = {
      sub: userId,
      phone: user?.phone,
      role,
      is_admin,
    }

    const jwtSecret = this.configService.get<string>('JWT_SECRET', 'default_jwt_secret_change_in_prod')
    const jwtRefreshSecret = this.configService.get<string>('JWT_REFRESH_SECRET', 'default_refresh_secret_change_in_prod')

    const access_token = this.jwtService.sign(payload, {
      secret: jwtSecret,
      expiresIn: '15m',
    })

    const refresh_token = this.jwtService.sign(payload, {
      secret: jwtRefreshSecret,
      expiresIn: '7d',
    })

    return { access_token, refresh_token }
  }

  async refreshTokens(
    refreshToken: string,
  ): Promise<{ access_token: string; refresh_token: string }> {
    let payload: any
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'default_refresh_secret_change_in_prod'),
      })
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token')
    }

    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    })

    if (!user) {
      throw new UnauthorizedException('User not found')
    }

    return this.createTokens(user.id, user.primary_role)
  }

  private sanitizeUser(user: any) {
    const { ...safe } = user
    return safe
  }
}
