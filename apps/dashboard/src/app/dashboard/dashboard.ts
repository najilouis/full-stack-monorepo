import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import {
  AuditLog,
  CreateTaskDto, RoleType, Task, TaskCategory,
  TaskStatus, UpdateTaskDto, User,
} from '@libs/data';
import { AuthService } from '../services/auth.service';
import { TaskService } from '../services/task.service';
import { AuditService } from '../services/audit.service';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule, TitleCasePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.html',
})
export class DashboardComponent implements OnInit, OnDestroy {

  allTasks: Task[] = [];
  filtered: Task[] = [];
  currentUser: User | null = null;

  showTaskModal = false;
  editingTask: Task | null = null;
  taskForm: CreateTaskDto = this.blankTaskForm();

  showAuditModal = false;
  auditLogs: AuditLog[] = [];
  loadingAudit = false;

  search = '';
  byStatus = 'ALL';
  byCategory = 'ALL';

  readonly statusOptions = Object.values(TaskStatus);
  readonly categoryOptions = Object.values(TaskCategory);

  private sub = new Subscription();

  constructor(
    private taskService: TaskService,
    private authService: AuthService,
    private auditService: AuditService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();

    this.sub.add(
      this.taskService.tasks$.subscribe((tasks) => {
        this.allTasks = tasks;
        this.filter();
        this.cdr.detectChanges();
      }),
    );

    this.taskService.load().subscribe({
      error: (e) => { if (e.status === 401) this.logout(); },
    });
  }

  ngOnDestroy(): void { this.sub.unsubscribe(); }

  filter(): void {
    this.filtered = this.allTasks.filter((t) =>
      (this.byStatus === 'ALL' || t.status === this.byStatus) &&
      (this.byCategory === 'ALL' || t.category === this.byCategory) &&
      (!this.search || t.title.toLowerCase().includes(this.search.toLowerCase())),
    );
  }

  openTaskModal(task?: Task): void {
    this.editingTask = task ?? null;
    this.taskForm = task
      ? {
        title: task.title, description: task.description,
        status: task.status, category: task.category
      }
      : this.blankTaskForm();
    this.showTaskModal = true;
  }

  closeTaskModal(): void { this.showTaskModal = false; }

  saveTask(): void {
    if (!this.taskForm.title.trim()) return;
    const req$ = this.editingTask
      ? this.taskService.update(this.editingTask.id, this.taskForm as UpdateTaskDto)
      : this.taskService.create(this.taskForm);

    req$.subscribe({
      next: () => this.closeTaskModal(),
      error: (e) => alert(e.error?.message ?? 'Something went wrong'),
    });
  }

  deleteTask(task: Task): void {
    if (!confirm(`Delete "${task.title}"?`)) return;
    this.taskService.remove(task.id).subscribe({
      error: (e) => alert(e.error?.message ?? 'Could not delete task'),
    });
  }


  logout(): void { this.authService.logout(); this.router.navigate(['/login']); }

  statusBadge(s: TaskStatus): string {
    const m: Record<TaskStatus, string> = {
      [TaskStatus.TODO]: 'bg-gray-100 text-gray-700',
      [TaskStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-700',
      [TaskStatus.DONE]: 'bg-green-100 text-green-700',
    };
    return m[s] ?? '';
  }

  categoryBadge(c: TaskCategory): string {
    const m: Record<TaskCategory, string> = {
      [TaskCategory.WORK]: 'bg-purple-100 text-purple-700',
      [TaskCategory.PERSONAL]: 'bg-pink-100 text-pink-700',
    };
    return m[c] ?? '';
  }

  private blankTaskForm(): CreateTaskDto {
    return {
      title: '', description: '',
      status: TaskStatus.TODO,
      category: TaskCategory.WORK
    };
  }

  // Audit
  canViewAudit(): boolean {
    const role = this.currentUser?.role?.name;
    return role === RoleType.OWNER || role === RoleType.ADMIN;
  }

  openAuditLog(): void {
    if (!this.canViewAudit()) {
      alert('You do not have permission to view audit logs');
      return;
    }

    this.showAuditModal = true;
    this.loadingAudit = true;
    this.auditLogs = [];

    this.auditService.getAll().subscribe({
      next: (logs) => {
        this.auditLogs = logs;
        this.loadingAudit = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.loadingAudit = false;
        alert(err.error?.message ?? 'Failed to load audit logs');
        this.showAuditModal = false;
      },
    });
  }

  closeAuditModal(): void {
    this.showAuditModal = false;
    this.auditLogs = [];
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleString();
  }

}
