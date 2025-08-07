export interface Product {
  product_id?: number;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category: string;
  picture?: string;
  enabled: boolean;
  product_date?: string;
} 