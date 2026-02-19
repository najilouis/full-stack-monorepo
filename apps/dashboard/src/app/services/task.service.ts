import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, of, tap } from 'rxjs';
import { CreateTaskDto, Task, UpdateTaskDto } from '@libs/data';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private tasks$$ = new BehaviorSubject<Task[]>([]);
  readonly tasks$ = this.tasks$$.asObservable();

  private readonly base = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) { }

  load(): Observable<Task[]> {
    return this.http
      .get<Task[]>(this.base)
      .pipe(
        tap((tasks) => this.tasks$$.next(tasks)),
        catchError((_error) => {
          return of([]);
        }),);
  }

  create(dto: CreateTaskDto): Observable<Task> {
    return this.http
      .post<Task>(this.base, dto)
      .pipe(tap(() => this.load().subscribe()));
  }

  update(id: string, dto: UpdateTaskDto): Observable<Task> {
    return this.http
      .patch<Task>(`${this.base}/${id}`, dto)
      .pipe(tap(() => this.load().subscribe()));
  }

  remove(id: string): Observable<unknown> {
    return this.http
      .delete(`${this.base}/${id}`)
      .pipe(tap(() => this.load().subscribe()));
  }
}
