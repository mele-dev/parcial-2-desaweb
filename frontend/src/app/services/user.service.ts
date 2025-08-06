import { inject, Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  constructor() {}
  private readonly apiUrl = environment.apiUrl;
  private readonly http = inject(HttpClient);

  resetPassword(token: string, newPass: string) {
    const url = `${this.apiUrl}auth/reset-password`;
    return firstValueFrom(
      this.http.post(url, { token: token, newPassword: newPass })
    );
  }

  async passwordRequest(userEmail: string) {
    const url = `${this.apiUrl}auth/forgot-password`;
    return firstValueFrom(this.http.post(url, { email: userEmail }));
  }

  changePassword(id: number, currentPassword: string, newPassword: string): Promise<{ message: string }> {
    const url = `${this.apiUrl}users/${id}/password`;
    const body = { currentPassword, newPassword };
    return firstValueFrom(this.http.put<{ message: string }>(url, body));
  }

  getUser(userId: number): Promise<Omit<User, 'password'>> {
    const url = `${this.apiUrl}users/${userId}`;
    return firstValueFrom(this.http.get<Omit<User, 'password'>>(url));
  }

  updateUser(
    userId: number,
    user: Partial<Pick<User, 'name' | 'email'>>
  ): Promise<{ user: Omit<User, 'password'>; message: string }> {
    const url = `${this.apiUrl}users/${userId}`;
    return firstValueFrom(
      this.http.put<{ user: Omit<User, 'password'>; message: string }>(
        url,
        user
      )
    );
  }

  deleteUser(userId: number): Promise<{ message: string }> {
    const url = `${this.apiUrl}users/${userId}`;
    return firstValueFrom(this.http.delete<{ message: string }>(url));
  }

  getAllUser(): Promise<Omit<User, 'password'>[]> {
    const url = `${this.apiUrl}users`;
    return firstValueFrom(this.http.get<Omit<User, 'password'>[]>(url));
  }
}
