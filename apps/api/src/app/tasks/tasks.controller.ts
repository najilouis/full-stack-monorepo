import {
  Body, Controller, Delete, Get,
  Param, Patch, Post, Request, UseGuards,
} from '@nestjs/common';
import { CreateTaskDto, PermissionAction, UpdateTaskDto } from '@libs/data';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RBACGuard } from '../auth/rbac.guard';
import { TasksService } from './tasks.service';
import { RequirePermission } from '@libs/auth';

@Controller('tasks')
@UseGuards(JwtAuthGuard, RBACGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) { }

  @Post()
  @RequirePermission(PermissionAction.CREATE, 'task')
  create(@Body() dto: CreateTaskDto, @Request() req: any) {
    return this.tasksService.create(dto, req.user);
  }

  @Get()
  @RequirePermission(PermissionAction.READ, 'task')
  findAll(@Request() req: any) {
    return this.tasksService.findAll(req.user);
  }


  @Patch(':id')
  @RequirePermission(PermissionAction.UPDATE, 'task')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @Request() req: any,
  ) {
    return this.tasksService.update(id, dto, req.user);
  }

  @Delete(':id')
  @RequirePermission(PermissionAction.DELETE, 'task')
  remove(@Param('id') id: string, @Request() req: any) {
    return this.tasksService.remove(id, req.user);
  }
}
