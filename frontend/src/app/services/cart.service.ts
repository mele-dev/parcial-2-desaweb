import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Cart, CartSummary } from '../models/cart.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  constructor() {}

  getCart(userId: number) {
    return firstValueFrom(
      this.http.get<Cart>(`${this.apiUrl}users/carts/${userId}`)
    );
  }

  addProduct(userId: number, productId: number, quantity: number) {
    return firstValueFrom(
      this.http.post<Cart>(`${this.apiUrl}users/carts/${userId}`, {
        product_id: productId,
        quantity,
      })
    );
  }

  removeProduct(userId: number, productId: number) {
    return firstValueFrom(
      this.http.delete<{ message: string }>(
        `${this.apiUrl}users/carts/${userId}/${productId}`
      )
    );
  }

  updateProductQuantity(userId: number, productId: number, quantity: number) {
    return firstValueFrom(
      this.http.put<Cart>(`${this.apiUrl}users/carts/${userId}/${productId}`, {
        quantity,
      })
    );
  }

  emptyCart(userId: number) {
    return firstValueFrom(
      this.http.delete<{ message: string }>(
        `${this.apiUrl}users/carts/${userId}`
      )
    );
  }

  getSummary(userId: number) {
    return firstValueFrom(
      this.http.get<CartSummary>(`${this.apiUrl}users/carts/${userId}/summary`)
    );
  }

  checkout(userId: number) {
    return firstValueFrom(
      this.http.post<{
        message: string;
        sale_id: number;
        total: number;
        quantity: number;
      }>(`${this.apiUrl}users/carts/${userId}/checkout`, {})
    );
  }
}
