import { Product } from './product.model';

export interface Cart {
  user_id: number;
  cart_id: number;
  quantity: number;
  products: Omit<Product, 'description' | 'picture'>[]; 
}

export interface CartProductWithDetails extends Product {
  cart_id: number;
  quantity: number;
}

export interface CartSummary {
  totalItems: number;
  totalPrice: number;
  products: CartProductWithDetails[];
}
