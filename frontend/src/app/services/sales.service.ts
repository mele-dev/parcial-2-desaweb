import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { firstValueFrom } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SalesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  constructor() {}

  getAllForAdmin(): Promise<any[]> {
    return firstValueFrom(
      this.http.get<any[]>(`${this.apiUrl}users/allSales`)
    );
  }

  getAllForUser(
    userId: number
  ): Promise<any[]> {
    return firstValueFrom(
      this.http.get<any[]>(
        `${this.apiUrl}users/${userId}/purchases`
      )
    );
  }
}
