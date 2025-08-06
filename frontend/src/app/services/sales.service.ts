import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Sale } from '../models/sale.model';
import { firstValueFrom } from 'rxjs';
import { Product } from '../models/product.model';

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
