import pool from "../services/pool.js";
export class CartRepository {
    // traer carrito de un usuario
    async findByUserId(user_id) {
        const res = await pool.query("SELECT * FROM public.carts WHERE user_id = $1;", [user_id]);
        return res.rows[0] ?? null;
    }
    // crear el carrito
    async create(user_id) {
        const res = await pool.query("INSERT INTO public.carts (user_id) VALUES ($1) RETURNING cart_id, user_id;", [user_id]);
        return res.rows[0];
    }
    // borrarlo
    async delete(cart_id) {
        await pool.query("DELETE FROM public.carts WHERE cart_id = $1;", [cart_id]);
    }
}
//# sourceMappingURL=cart.repository.js.map