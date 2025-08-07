import pool from "../services/pool.js";
import { Product } from "../schemas/product.schema.js";

export type CartProduct = {
  cart_id: number;
  product_id: number;
  quantity: number;
};

export type CartProductWithDetails = Product & {
  cart_id: number;
  quantity: number;
};

export class CartProductRepository {
  async addProduct(
    cart_id: number,
    product_id: number,
    quantity: number
  ): Promise<void> {
    await pool.query(
      `INSERT INTO public.cart_products (cart_id, product_id, quantity)
       VALUES ($1, $2, $3)
       ON CONFLICT (cart_id, product_id) DO UPDATE SET quantity = cart_products.quantity + EXCLUDED.quantity;`,
      [cart_id, product_id, quantity]
    );
  }

  async updateProductQuantity(
    cart_id: number,
    product_id: number,
    quantity: number
  ): Promise<void> {
    await pool.query(
      `UPDATE public.cart_products
       SET quantity = $3
       WHERE cart_id = $1 AND product_id = $2;`,
      [cart_id, product_id, quantity]
    );
  }

  async removeProduct(cart_id: number, product_id: number): Promise<void> {
    await pool.query(
      "DELETE FROM public.cart_products WHERE cart_id = $1 AND product_id = $2;",
      [cart_id, product_id]
    );
  }

  async getProducts(cart_id: number): Promise<CartProduct[]> {
    const res = await pool.query(
      "SELECT * FROM public.cart_products WHERE cart_id = $1;",
      [cart_id]
    );
    return res.rows;
  }

  async getProductsWithDetails(cart_id: number): Promise<CartProductWithDetails[]> {
    const res = await pool.query(
      `SELECT 
        cp.cart_id,
        cp.product_id,
        cp.quantity,
        p.name,
        p.description,
        p.price,
        p.enabled,
        p.category,
        p.picture,
        p.stock,
        p.product_date
      FROM public.cart_products cp
      INNER JOIN public.products p ON cp.product_id = p.product_id
      WHERE cp.cart_id = $1;`,
      [cart_id]
    );
    return res.rows;
  }

  async emptyCart(cart_id: number): Promise<boolean> {
    const bdResponse = await pool.query(
      "DELETE from public.cart_products WHERE cart_id = $1 RETURNING cart_id;",
      [cart_id]
    );

    return (bdResponse.rowCount ?? 0) > 0;
  }
}
