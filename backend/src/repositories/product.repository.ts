import { CrudRepository } from "./crud.repository.js";
import pool from "../services/pool.js";
import { Product } from "../schemas/product.schema.js";


export class ProductRepository extends CrudRepository<Product> {
  override async getAll(): Promise<Product[]> {
    const bdResponse = await pool.query("SELECT * FROM public.products;");
    return bdResponse.rows as Product[];
  }

  async getHotProducts(): Promise<Product[]> {
    const bdResponse = await pool.query("SELECT * FROM public.products order by product_date desc LIMIT 3;");
    return bdResponse.rows as Product[];
  }

  override async getById(id: number): Promise<Product | null> {
    const bdResponse = await pool.query(
      "SELECT * FROM public.products WHERE product_id = $1;",
      [id]
    );

    return bdResponse.rowCount ?? 0 ? (bdResponse.rows[0] as Product) : null;
  }

  override async create(body: Product): Promise<Product> {
    const bdResponse = await pool.query(
      `INSERT INTO public.products (name, description, price, stock, enabled, picture, category)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING product_id, name, description, price, stock, enabled, picture, category`,
      [
        body.name,
        body.description ?? null,
        body.price,
        body.stock,
        body.enabled,
        body.picture ?? null,
        body.category,
      ]
    );

    return bdResponse.rows[0] as Product;
  }

  override async update(body: Product): Promise<Product | null> {
    const bdResponse = await pool.query(
      `UPDATE public.products
       SET name = $1, 
           description = $2, 
           price = $3, 
           stock = $4, 
           enabled = $5, 
           picture = $6,
           category = $7
       WHERE product_id = $8
       RETURNING product_id, name, description, price, stock, enabled, picture, category`,
      [
        body.name,
        body.description ?? null,
        body.price,
        body.stock,
        body.enabled,
        body.picture ?? null,
        body.category,
        body.product_id,
      ]
    );

    return (bdResponse.rowCount ?? 0) > 0
      ? (bdResponse.rows[0] as Product)
      : null;
  }

  override async erase(id: number): Promise<boolean> {
    const bdResponse = await pool.query(
      `DELETE FROM public.products WHERE product_id = $1 RETURNING product_id`,
      [id]
    );

    return (bdResponse.rowCount ?? 0) > 0;
  }

  async findAvailables(filters: {
    q?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
  }): Promise<Product[]> {

    const bdResponse = await pool.query(
      `SELECT *
       FROM public.products
       WHERE enabled = true
         AND ($1::text IS NULL OR LOWER(name) LIKE LOWER($1))
         AND ($2::text IS NULL OR category = $2)
         AND ($3::numeric IS NULL OR price >= $3)
         AND ($4::numeric IS NULL OR price <= $4)
;`,
      [
        filters.q ? `%${filters.q.toLowerCase()}%` : null,
        filters.category ?? null,
        filters.minPrice ?? null,
        filters.maxPrice ?? null,
      ]
    );
    return bdResponse.rows as Product[];
  }
}
