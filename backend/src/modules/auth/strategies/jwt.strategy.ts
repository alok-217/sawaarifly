import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from '../../../config/prisma.service'

export interface JwtPayload {
  sub: string
  phone: string
  role: string
  is_admin: boolean
  iat?: number
  exp?: number
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', 'default_jwt_secret_change_in_prod'),
    })
  }

  async validate(payload: JwtPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        phone: true,
        email: true,
        name: true,
        photo_url: true,
        primary_role: true,
        language: true,
        kyc_status: true,
        trust_score: true,
        current_city: true,
        created_at: true,
      },
    })

    if (!user) {
      throw new UnauthorizedException('User not found or account has been removed')
    }

    // Attach is_admin flag from payload (since schema doesn't have is_admin yet)
    // NOTE: Add `is_admin Boolean @default(false)` to User model in schema.prisma
    // for DB-level admin flag. For now we use ADMIN_EMAILS env variable.
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)

    const is_admin =
      payload.is_admin === true ||
      (user.email ? adminEmails.includes(user.email.toLowerCase()) : false)

    return { ...user, is_admin }
  }
}
