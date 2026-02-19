import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CreateTaskDto, RoleType, UpdateTaskDto } from '@libs/data';
import { AuditService } from '../audit/audit.service';
import { Organization } from '../entities/organization.entity';
import { Task } from '../entities/task.entity';
import { User } from '../entities/user.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepo: Repository<Task>,
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,
    private readonly auditService: AuditService,
  ) { }

  async create(dto: CreateTaskDto, user: User): Promise<Task> {
    const task = await this.taskRepo.save(
      this.taskRepo.create({
        ...dto,
        organizationId: user.organizationId,
        createdBy: user.id,
      }),
    );
    await this.auditService.addLog({
      userId: user.id,
      action: 'CREATE',
      resource: 'task',
      resourceId: task.id,
      details: task.title,
    });
    return task;
  }

  async findAll(user: User): Promise<Task[]> {
    const orgIds = await this._resolveOrgScope(user);

    const tasks = await this.taskRepo.find({
      where: { organizationId: In(orgIds) },
      relations: ['creator', 'assignee', 'organization'],
      order: { createdAt: 'DESC' },
    });

    if (user.role.name === RoleType.VIEWER) {
      return tasks.filter(
        (t) => t.createdBy === user.id || t.assignedTo === user.id,
      );
    }

    return tasks;
  }

  async update(id: string, dto: UpdateTaskDto, user: User): Promise<Task> {
    if (user.role.name === RoleType.VIEWER) {
      throw new ForbiddenException('Viewers cannot update tasks');
    }
    const task = await this._findOne(id, user);
    Object.assign(task, dto);
    const updated = await this.taskRepo.save(task);
    await this.auditService.addLog({
      userId: user.id,
      action: 'UPDATE',
      resource: 'task',
      resourceId: task.id,
      details: task.title,
    });
    return updated;
  }

  async remove(id: string, user: User): Promise<{ deleted: true }> {
    if (user.role.name === RoleType.VIEWER) {
      throw new ForbiddenException('Viewers cannot delete tasks');
    }
    const task = await this._findOne(id, user);
    await this.auditService.addLog({
      userId: user.id,
      action: 'DELETE',
      resource: 'task',
      resourceId: task.id,
      details: task.title,
    });
    await this.taskRepo.remove(task);
    return { deleted: true };
  }

  private async _findOne(id: string, user: User): Promise<Task> {
    const task = await this.taskRepo.findOne({
      where: { id },
      relations: ['creator', 'assignee', 'organization'],
    });
    if (!task) throw new NotFoundException(`Task ${id} not found`);
    await this._assertTaskAccess(task, user);
    return task;
  }

  private async _resolveOrgScope(user: User): Promise<string[]> {
    const ids = [user.organizationId];
    if (user.role.name !== RoleType.VIEWER) {
      const children = await this.orgRepo.find({
        where: { parentId: user.organizationId },
      });
      ids.push(...children.map((o) => o.id));
    }
    return ids;
  }

  private async _assertTaskAccess(task: Task, user: User): Promise<void> {
    const scope = await this._resolveOrgScope(user);
    if (!scope.includes(task.organizationId)) {
      throw new ForbiddenException('Cannot view tasks outside your organization');
    }
    if (
      user.role.name === RoleType.VIEWER &&
      task.createdBy !== user.id &&
      task.assignedTo !== user.id
    ) {
      throw new ForbiddenException('Viewers can only access their own tasks');
    }
  }
}
