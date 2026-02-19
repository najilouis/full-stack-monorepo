import {
  CanActivate, ExecutionContext,
  ForbiddenException, Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionAction } from '@libs/data';
import { PERMISSION_KEY } from '@libs/auth';

@Injectable()
export class RBACGuard implements CanActivate {
  constructor(private reflector: Reflector) { }

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.get<{ action: PermissionAction; resource: string }>(
      PERMISSION_KEY,
      context.getHandler(),
    );

    if (!required) return true;

    const { user } = context.switchToHttp().getRequest();

    if (!user?.role?.permissions) {
      throw new ForbiddenException('User has no permissions');
    }

    const allowed = user.role.permissions.some(
      (p: { action: string; resource: string }) =>
        p.action === required.action &&
        p.resource === required.resource,
    );

    if (!allowed) {
      throw new ForbiddenException(
        `Your "${user.role.name}" role is not permitted to make this action`,
      );
    }

    return true;
  }
}
