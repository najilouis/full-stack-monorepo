import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthResponse, LoginDto, User } from '@libs/data';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser$$ = new BehaviorSubject<User | null>(this.loadStoredUser());
  readonly currentUser$ = this.currentUser$$.asObservable();

  constructor(private http: HttpClient) { }

  login(dto: LoginDto): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${environment.apiUrl}/auth/login`, dto)
      .pipe(tap((res) => this.persist(res)));
  }

  logout(): void {
    localStorage.removeItem('access_token');
    localStorage.removeItem('current_user');
    this.currentUser$$.next(null);
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): User | null {
    return this.currentUser$$.value;
  }

  private persist(res: AuthResponse): void {
    localStorage.setItem('access_token', res.accessToken);
    localStorage.setItem('current_user', JSON.stringify(res.user));
    this.currentUser$$.next(res.user as User);
  }

  private loadStoredUser(): User | null {
    try {
      return JSON.parse(localStorage.getItem('current_user') ?? 'null');
    } catch {
      return null;
    }
  }
}
