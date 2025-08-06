import { CrudRepository } from "./crud.repository.js";
import pool from "../services/pool.js";
import { Sale } from "../schemas/sale.schema.js";
import { CartProductWithDetails } from "./cart.products.repository.js";

export class SaleRepository extends CrudRepository<Sale> {
  override getAll(): Promise<
    {
      date?: string;
      sale_id: number;
      user_id: number;
      total: number;
      quantity: number;
    }[]
  > {
    throw new Error("Method not implemented.");
  }
  async getAllForUsers(userId: number): Promise<any[]> {
    const query = `
        SELECT 
      s.sale_id,
      s.user_id,
      s.date,
      s.total,
      s.quantity,
      ps.product_id,
      ps.name_snapshot,
      ps.unit_price_snapshot,
      ps.picture
    FROM public.sales s
    JOIN public.product_snapshot ps ON s.sale_id = ps.sale_id
    WHERE s.user_id = $1
    ORDER BY s.sale_id DESC;
  `;

    const bdResponse = await pool.query(query, [userId]);
    return bdResponse.rows;
  }

  async createSaleTransaction(body: Sale, products: CartProductWithDetails[]) {
    const bdConnection = await pool.connect();
    try {
      await bdConnection.query("BEGIN");

      const query = body.date
        ? `INSERT INTO public.sales (user_id, date, total, quantity)
         VALUES ($1, $2, $3, $4)
         RETURNING sale_id, user_id, date, total, quantity`
        : `INSERT INTO public.sales (user_id, total, quantity)
         VALUES ($1, $2, $3)
         RETURNING sale_id, user_id, date, total, quantity`;

      const values = body.date
        ? [body.user_id, body.date, body.total, body.quantity]
        : [body.user_id, body.total, body.quantity];

      const saleResponse = await bdConnection.query(query, values);

      const saleId = saleResponse.rows[0].sale_id;

      // guardamos los snapshot de los productos
      for (const p of products) {
        await bdConnection.query(
          `INSERT INTO product_snapshot (product_id, sale_id, name_snapshot, unit_price_snapshot, picture)
         VALUES ($1, $2, $3, $4, $5)`,
          [p.product_id, saleId, p.name, p.price, p.picture]
        );

        // decrementamos el stock de los productos
        const stockUpdate = await bdConnection.query(
          `UPDATE products SET stock = stock - $1 WHERE product_id = $2 AND stock >= $1`,
          [p.quantity, p.product_id]
        );

        if (stockUpdate.rowCount === 0) {
          throw new Error(
            `No hay suficiente stock del producto con id ${p.product_id}`
          );
        }
      }
      await bdConnection.query("COMMIT");
      return { success: true, saleId };
    } catch (err) {
      await bdConnection.query("ROLLBACK");
      console.error("Error finalizing purchase: ", err);
      return { success: false };
    } finally {
      bdConnection.release();
    }
  }

  async getSalesWithUsers() {
    const bdResponse = await pool.query(`SELECT 
    s.sale_id,
    s.user_id,
    s.date,
    s.total,
    s.quantity,
    u.name,
    u.email,
    ps.name_snapshot,
    ps.unit_price_snapshot
  FROM 
    public.sales s
  INNER JOIN 
    public.users u ON s.user_id = u.user_id
    INNER JOIN public.product_snapshot ps ON ps.sale_id = s.sale_id;
`);
    return bdResponse.rows;
  }

  async findSalesByUserId(user_id: number): Promise<Sale[]> {
    const bdResponse = await pool.query(
      "SELECT * FROM public.sales WHERE user_id = $1",
      [user_id]
    );
    return bdResponse.rows as Sale[];
  }

  override async getById(id: number): Promise<Sale | null> {
    const bdResponse = await pool.query(
      "SELECT * FROM public.sales WHERE sale_id = $1;",
      [id]
    );

    return (bdResponse.rowCount ?? 0) > 0 ? (bdResponse.rows[0] as Sale) : null;
  }

  override async create(body: Sale): Promise<Sale> {
    const query = body.date
      ? `INSERT INTO public.sales (user_id, date, total, quantity)
         VALUES ($1, $2, $3, $4)
         RETURNING sale_id, user_id, date, total, quantity`
      : `INSERT INTO public.sales (user_id, total, quantity)
         VALUES ($1, $2, $3)
         RETURNING sale_id, user_id, date, total, quantity`;

    const values = body.date
      ? [body.user_id, body.date, body.total, body.quantity]
      : [body.user_id, body.total, body.quantity];

    const bdResponse = await pool.query(query, values);
    return bdResponse.rows[0] as Sale;
  }

  override async update(body: Sale): Promise<Sale | null> {
    const bdResponse = await pool.query(
      `UPDATE public.sales
       SET user_id = $1, 
           date = $2, 
           total = $3, 
           quantity = $4
       WHERE sale_id = $5
       RETURNING sale_id, user_id, date, total, quantity`,
      [body.user_id, body.date ?? null, body.total, body.quantity, body.sale_id]
    );

    return (bdResponse.rowCount ?? 0) > 0 ? (bdResponse.rows[0] as Sale) : null;
  }

  override async erase(id: number): Promise<boolean> {
    const bdResponse = await pool.query(
      `DELETE FROM public.sales WHERE sale_id = $1 RETURNING sale_id`,
      [id]
    );

    return (bdResponse.rowCount ?? 0) > 0;
  }
}
