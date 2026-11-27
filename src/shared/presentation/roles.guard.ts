import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ErrorCode } from '../../common/constants/error-codes.js';
import type { UserRole } from '../../common/constants/user-role.js';
import { AppException } from '../domain/app.exception.js';
import { ROLES_KEY } from './roles.decorator.js';

interface RequestUser {
  role: UserRole;
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<UserRole[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles || roles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request & { user?: RequestUser }>();
    const user = request.user;
    if (!user || !roles.includes(user.role)) {
      throw new AppException({
        code: ErrorCode.FORBIDDEN,
        status: 403,
        messageKey: 'common.forbidden',
      });
    }

    return true;
  }
}
