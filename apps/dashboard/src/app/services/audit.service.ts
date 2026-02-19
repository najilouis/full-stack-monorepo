import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuditLog } from '@libs/data';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly base = `${environment.apiUrl}/audit-log`;

  constructor(private http: HttpClient) { }

  getAll(): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.base);
  }
}
