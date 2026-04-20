import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common'

// NOTE: For admin identification, we check user's email against ADMIN_EMAILS env variable
// (comma-separated list). The User model needs `is_admin Boolean @default(false)` added to
// schema.prisma if you want DB-level admin flag instead.
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest()
    const user = request.user

    if (!user) {
      throw new ForbiddenException('Authentication required')
    }

    // Check is_admin flag (requires is_admin field on User model)
    if (user.is_admin) {
      return true
    }

    // Fallback: check ADMIN_EMAILS env variable
    const adminEmails = (process.env.ADMIN_EMAILS || '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)

    if (user.email && adminEmails.includes(user.email.toLowerCase())) {
      return true
    }

    throw new ForbiddenException('Admin access required')
  }
}
