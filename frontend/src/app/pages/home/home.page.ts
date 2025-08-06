import { Component, inject, signal, OnInit, resource } from '@angular/core';
import { RouterLink, ActivatedRoute, ParamMap } from '@angular/router';

import {
  IonButton,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
} from '@ionic/angular/standalone';
import { AuthService } from 'src/app/services/auth.service';
import { ProductService } from 'src/app/services/product.service';
import { Product } from 'src/app/models/product.model';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { WebsocketService } from 'src/app/services/websocket.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    IonButton,
    RouterLink,
    ProductCardComponent,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
  ],
})
export class HomePage implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly authService = inject(AuthService);
  private readonly websocketService = inject(WebsocketService);
  private readonly route = inject(ActivatedRoute);

  public isLoguedIn = this.authService.isThereSomeone();
  public availablesProducts = signal<Product[]>([]);
  public allProducts = signal<Product[]>([]);

  constructor() {}

  public readonly currentUser = resource({
    params: this.websocketService.login,
    loader: async () => {
      if (!this.authService.isThereSomeone()) {
        return null;
      }
      return await this.authService.getCurrentUser();
    },
  });

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(async (params) => {
      await this.loadProducts(params);
    });
  }

  private async loadProducts(params?: ParamMap): Promise<void> {
    const paramMap = params ?? this.route.snapshot.queryParamMap;
    const filters: {
      q?: string;
      category?: string;
      minPrice?: number;
      maxPrice?: number;
    } = {};
    const q = paramMap.get('q');
    if (q) filters.q = q;
    const category = paramMap.get('category');
    if (category) filters.category = category;
    const minPrice = paramMap.get('minPrice');
    if (minPrice) filters.minPrice = Number(minPrice);
    const maxPrice = paramMap.get('maxPrice');
    if (maxPrice) filters.maxPrice = Number(maxPrice);

    const products = await this.productService.getAvailableProducts(filters);
    this.availablesProducts.set(products);
    const adminProducts = await this.productService.getAllProducts();
    this.allProducts.set(adminProducts);
  }

  async ionViewWillEnter(): Promise<void> {
    await this.loadProducts();
  }

  onProductDeleted(productId: number): void {
    const updated = this.allProducts().filter(
      (p) => p.product_id !== productId
    );
    this.allProducts.set(updated);
  }

  out() {
    this.authService.logOut();
  }
}
