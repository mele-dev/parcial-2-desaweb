import pool from "../services/pool.js";
import { CrudRepository } from "./crud.repository.js";
export class UserRepository extends CrudRepository {
    async createForGoogle(name, email, verified) {
        const bdResponse = await pool.query(`INSERT INTO public.users (name, email, is_admin, verified)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, name, email, is_admin, verified`, [name, email, false, verified]);
        return bdResponse.rows[0];
    }
    async findByEmail(email) {
        const bdResponse = await pool.query("SELECT user_id, name, is_admin FROM public.users WHERE email=$1;", [email]);
        return bdResponse.rows[0] ?? null;
    }
    async verifyAccount(email) {
        const bdResponse = await pool.query("UPDATE public.users SET verified = true WHERE email = $1 RETURNING user_id;", [email]);
        return bdResponse.rows[0] ?? null;
    }
    async resetPassword(email, newPassword) {
        const bdResponse = await pool.query("UPDATE public.users SET password = crypt($2, gen_salt('bf')) WHERE email = $1 RETURNING email;", [email, newPassword]);
        return bdResponse.rows[0] ?? null;
    }
    async findByEmailAndPassword(email, password) {
        const bdResponse = await pool.query("SELECT user_id, name, is_admin FROM public.users WHERE email=$1 and password=crypt($2, password);", [email, password]);
        return bdResponse.rows[0] ?? null;
    }
    async changePassword(id, current, newPassword) {
        const bdResponse = await pool.query("UPDATE public.users SET password = crypt($3, gen_salt('bf')) WHERE user_id = $1 AND password = crypt($2, password) RETURNING user_id;", [id, current, newPassword]);
        const updated = (bdResponse.rowCount ?? 0) > 0;
        return updated;
    }
    async partialUpdate(id, name, email) {
        let bdResponse;
        if (name && !email) {
            bdResponse = await pool.query("UPDATE public.users SET name = $2 WHERE user_id = $1 RETURNING *;", [id, name]);
        }
        else if (email && !name) {
            bdResponse = await pool.query("UPDATE public.users SET email = $2 WHERE user_id = $1 RETURNING *;", [id, email]);
        }
        else if (email && name) {
            bdResponse = await pool.query("UPDATE public.users SET name = $2, email = $3 WHERE user_id = $1 RETURNING *;", [id, name, email]);
        }
        else {
            throw new Error("Debe proporcionarse al menos un campo para actualizar");
        }
        return bdResponse.rows[0];
    }
    async getAll() {
        const bdResponse = await pool.query("SELECT * FROM public.users;");
        return bdResponse.rows;
    }
    async getById(id) {
        const bdResponse = await pool.query("SELECT * FROM public.users WHERE user_id=$1;", [id]);
        return bdResponse.rows[0] ?? null;
    }
    async create(body) {
        const bdResponse = await pool.query(`INSERT INTO public.users (name, email, password, is_admin, verified)
       VALUES ($1, $2, crypt($3, gen_salt('bf')), $4, $5)
       RETURNING user_id, name, email, is_admin, verified`, [
            body.name,
            body.email,
            body.password,
            body.is_admin ?? false,
            body.verified ?? false,
        ]);
        return bdResponse.rows[0];
    }
    async update(body) {
        const bdResponse = await pool.query(`UPDATE public.users
       SET name = $1, email = $2, password = crypt($3, gen_salt('bf'))
       WHERE user_id = $4
       RETURNING user_id, name, email`, [body.name, body.email, body.password, body.user_id]);
        return bdResponse.rows[0] ?? null;
    }
    async erase(id) {
        const bdResponse = await pool.query(`DELETE FROM public.users WHERE user_id = $1 RETURNING user_id`, [id]);
        return (bdResponse.rowCount ?? 0) > 0;
    }
}
//# sourceMappingURL=user.repository.js.map