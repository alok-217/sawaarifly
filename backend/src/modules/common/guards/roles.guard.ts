import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { PrimaryRole } from '@prisma/client'
import { ROLES_KEY } from '../decorators/roles.decorator'

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<PrimaryRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ])

    if (!requiredRoles || requiredRoles.length === 0) {
      return true
    }

    const request = context.switchToHttp().getRequest()
    const user = request.user

    if (!user) {
      throw new ForbiddenException('Access denied')
    }

    // Admins bypass role checks
    if (user.is_admin) {
      return true
    }

    const userRole: PrimaryRole = user.primary_role

    // BOTH role users can act as MAALIK or KIRAYDAAR
    if (userRole === PrimaryRole.BOTH) {
      return true
    }

    const hasRole = requiredRoles.some((role) => role === userRole)
    if (!hasRole) {
      throw new ForbiddenException(`This action requires one of these roles: ${requiredRoles.join(', ')}`)
    }

    return true
  }
}
