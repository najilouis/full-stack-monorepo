import { SetMetadata } from '@nestjs/common';
import { PermissionAction } from '@libs/data';

export const IS_PUBLIC_KEY = 'isPublic';
export const PERMISSION_KEY = 'permission';

// to set a route as publicly accessible and no JWT is required
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const RequirePermission = (action: PermissionAction, resource: string) =>
  SetMetadata(PERMISSION_KEY, { action, resource });
