import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';
import { User } from '../models/user.model';
import { LoginResponse } from '../models/login-response.model';
import { UserService } from './user.service';
import { WebsocketService } from './websocket.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly apiUrl = environment.apiUrl;
  private readonly http = inject(HttpClient);
  private readonly websocket = inject(WebsocketService);

  constructor() {}

  async login(email: string, password: string): Promise<LoginResponse> {
    const url = `${this.apiUrl}auth/login`;
    const data = { email, password };
    const response = await firstValueFrom(
      this.http.post<LoginResponse>(url, data)
    );
    localStorage.setItem('token', response.token);
    localStorage.setItem('user_id', response.user_id.toString());
    return response;
  }

  async loginSuplantation(user_id: number): Promise<LoginResponse> {
    const url = `${this.apiUrl}auth/login-suplantation`;
    const data = { user_id };
    const response = await firstValueFrom(
      this.http.post<LoginResponse>(url, data)
    );
    localStorage.setItem('token', response.token);
    localStorage.setItem('user_id', user_id.toString());
    return response;
  }

  register(
    user: Omit<User, 'user_id'>
  ): Promise<{ user: Omit<User, 'password'>; message: string }> {
    return firstValueFrom(
      this.http.post<{ user: Omit<User, 'password'>; message: string }>(
        this.apiUrl + 'users',
        user
      )
    );
  }

  logOut() {
    localStorage.removeItem('token');
    localStorage.removeItem('user_id');
    localStorage.clear()
    this.websocket.login.set('login ' + Math.floor(Math.random() * 1000000));
  }

  isThereSomeone(): boolean {
    const isThereSomeone = localStorage.getItem('token');
    return !!isThereSomeone;
  }

  async getCurrentUser(): Promise<Omit<User, 'password'>> {
    const userId = localStorage.getItem('user_id');
    if (!userId || !this.isThereSomeone()) {
      throw new Error('No user logged in');
    }
    const url = `${this.apiUrl}users/${userId}`;
    return await firstValueFrom(this.http.get<Omit<User, 'password'>>(url));
  }
}
