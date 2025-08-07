import { Injectable, inject } from '@angular/core';
import {
  HttpClient,
  HttpErrorResponse,
  HttpParams,
} from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Product } from '../models/product.model';
import { Photo } from '@capacitor/camera';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly apiUrl = `${environment.apiUrl}products`;
  private readonly http = inject(HttpClient);

  constructor() {}

  getProduct(productId: number): Promise<Product> {
    const url = `${this.apiUrl}/${productId}`;
    return firstValueFrom(this.http.get<Product>(url));
  }

  createProduct(
    product: Omit<Product, 'product_id'>
  ): Promise<{ product: Product; message: string }> {
    return firstValueFrom(
      this.http.post<{ product: Product; message: string }>(
        this.apiUrl,
        product
      )
    );
  }

  updateProduct(
    productId: number,
    product: Omit<Product, 'product_id'>
  ): Promise<{ product: Product; message: string }> {
    const url = `${this.apiUrl}/${productId}`;
    return firstValueFrom(
      this.http.put<{ product: Product; message: string }>(url, product)
    );
  }

  deleteProduct(productId: number): Promise<{ message: string }> {
    const url = `${this.apiUrl}/${productId}`;
    return firstValueFrom(this.http.delete<{ message: string }>(url));
  }

  getAvailableProducts(
    filters: {
      q?: string;
      category?: string;
      minPrice?: number;
      maxPrice?: number;
    } = {}
  ): Promise<Product[]> {
    const url = `${this.apiUrl}/availables`;
    let params = new HttpParams();
    if (filters.q) params = params.set('q', filters.q);
    if (filters.category) params = params.set('category', filters.category);
    if (filters.minPrice !== undefined)
      params = params.set('minPrice', filters.minPrice.toString());
    if (filters.maxPrice !== undefined)
      params = params.set('maxPrice', filters.maxPrice.toString());
    return firstValueFrom(this.http.get<Product[]>(url, { params }));
  }

  getAllProducts(): Promise<Product[]> {
    return firstValueFrom(this.http.get<Product[]>(this.apiUrl));
  }

  getHotProducts(): Promise<Product[]> {
    return firstValueFrom(this.http.get<Product[]>(`${this.apiUrl}/hotProducts`));
  }

  uploadPicture(productName: string, picture: FormData) {
    try {
      productName = productName.replace(/ /g, '-');
      return firstValueFrom(
        this.http.put(
          `${this.apiUrl}/${productName.toLocaleLowerCase()}/picture`,
          picture
        )
      );
    } catch (e) {
      console.log('Error al subir la foto.');
      return undefined;
    }
  }
}
