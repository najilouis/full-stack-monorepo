import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { RBACGuard } from './auth/rbac.guard';
import { AuditModule } from './audit/audit.module';
import { DatabaseService } from './database/database.service';

import { AuditLog } from './entities/audit-log.entity';
import { Organization } from './entities/organization.entity';
import { Permission } from './entities/permission.entity';
import { Role } from './entities/role.entity';
import { Task } from './entities/task.entity';
import { User } from './entities/user.entity';
import { TasksModule } from './tasks/tasks.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env['DB_DATABASE'] ?? 'database.sqlite',
      entities: [User, Organization, Role, Permission, Task, AuditLog],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([User, Organization, Role, Permission]),
    AuthModule,
    TasksModule,
    AuditModule,
  ],
  providers: [
    DatabaseService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RBACGuard },
  ],
})
export class AppModule { }
