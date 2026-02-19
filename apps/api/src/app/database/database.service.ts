import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { PermissionAction, RoleType } from '@libs/data';
import { Organization } from '../entities/organization.entity';
import { Permission } from '../entities/permission.entity';
import { Role } from '../entities/role.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class DatabaseService implements OnModuleInit {
  constructor(
    @InjectRepository(Organization) private orgRepo: Repository<Organization>,
    @InjectRepository(Role) private roleRepo: Repository<Role>,
    @InjectRepository(Permission) private permRepo: Repository<Permission>,
    @InjectRepository(User) private userRepo: Repository<User>,
  ) { }

  async onModuleInit() {
    if ((await this.roleRepo.count()) > 0) { // TODO add a better check
      console.log('[DB] Already initialized');
      return;
    }

    console.log('[DB] Initializing data');

    // Add organisations
    const parentOrg = await this.orgRepo.save({ name: 'Main Org', parentId: null });
    const subOrg = await this.orgRepo.save({ name: 'Sub Org', parentId: parentOrg.id }); // For the second level

    // Add the 3 roles
    const ownerRole = await this.roleRepo.save({ name: RoleType.OWNER });
    const adminRole = await this.roleRepo.save({ name: RoleType.ADMIN });
    const viewerRole = await this.roleRepo.save({ name: RoleType.VIEWER });

    // Permissions
    await this.permRepo.save([
      // Owner (has all permissions)
      { action: PermissionAction.CREATE, resource: 'task', roleId: ownerRole.id },
      { action: PermissionAction.READ, resource: 'task', roleId: ownerRole.id },
      { action: PermissionAction.UPDATE, resource: 'task', roleId: ownerRole.id },
      { action: PermissionAction.DELETE, resource: 'task', roleId: ownerRole.id },
      { action: PermissionAction.VIEW_AUDIT, resource: 'audit', roleId: ownerRole.id },
      // Admin (CRUD for tasks and audit view)
      { action: PermissionAction.CREATE, resource: 'task', roleId: adminRole.id },
      { action: PermissionAction.READ, resource: 'task', roleId: adminRole.id },
      { action: PermissionAction.UPDATE, resource: 'task', roleId: adminRole.id },
      { action: PermissionAction.DELETE, resource: 'task', roleId: adminRole.id },
      { action: PermissionAction.VIEW_AUDIT, resource: 'audit', roleId: adminRole.id },
      // Viewer (read tasks only)
      { action: PermissionAction.READ, resource: 'task', roleId: viewerRole.id },
    ] as Partial<Permission>[]);

    // Users
    const hashedPassword = await bcrypt.hash('123456', 10); // TODO hardcoded since we don't have a registration

    await this.userRepo.save([
      { email: 'owner@example.com', name: 'Owner', password: hashedPassword, roleId: ownerRole.id, organizationId: parentOrg.id },
      { email: 'admin@example.com', name: 'Admin', password: hashedPassword, roleId: adminRole.id, organizationId: parentOrg.id },
      { email: 'viewer@example.com', name: 'Viewer', password: hashedPassword, roleId: viewerRole.id, organizationId: parentOrg.id },
    ]);

    console.log('[DB] Done!');
  }
}
