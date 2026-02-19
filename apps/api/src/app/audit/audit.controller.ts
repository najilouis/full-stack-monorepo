import { Controller, ForbiddenException, Get, Request, UseGuards } from '@nestjs/common';
import { PermissionAction, RoleType } from '@libs/data';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RBACGuard } from '../auth/rbac.guard';
import { AuditService } from './audit.service';
import { RequirePermission } from '@libs/auth';

@Controller('audit-log')
@UseGuards(JwtAuthGuard, RBACGuard)
export class AuditController {
  constructor(private readonly auditService: AuditService) { }

  @Get()
  @RequirePermission(PermissionAction.VIEW_AUDIT, 'audit')
  findAll(@Request() req: any) {
    if (req.user.role.name === RoleType.VIEWER) {
      throw new ForbiddenException('Viewers cannot access audit logs');
    }
    return this.auditService.findAll();
  }
}
