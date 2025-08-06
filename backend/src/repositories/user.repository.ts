import pool from "../services/pool.js";
import { User } from "../schemas/user.schema.js";
import { CrudRepository } from "./crud.repository.js";

export class UserRepository extends CrudRepository<User> {
  async createForGoogle(
    name: string,
    email: string,
    verified: boolean
  ): Promise<User> {
    const bdResponse = await pool.query(
      `INSERT INTO public.users (name, email, is_admin, verified)
       VALUES ($1, $2, $3, $4)
       RETURNING user_id, name, email, is_admin, verified`,
      [name, email, false, verified]
    );
    return bdResponse.rows[0] as User;
  }

  async findByEmail(email: string): Promise<User | null> {
    const bdResponse = await pool.query(
      "SELECT user_id, name, is_admin FROM public.users WHERE email=$1;",
      [email]
    );
    return bdResponse.rows[0] ?? null;
  }

  async verifyAccount(email: string) {
    const bdResponse = await pool.query(
      "UPDATE public.users SET verified = true WHERE email = $1 RETURNING user_id;",
      [email]
    );
    return bdResponse.rows[0] ?? null;
  }

  async resetPassword(email: string, newPassword: string) {
    const bdResponse = await pool.query(
      "UPDATE public.users SET password = crypt($2, gen_salt('bf')) WHERE email = $1 RETURNING email;",
      [email, newPassword]
    );

    return bdResponse.rows[0] ?? null;
  }

  async findByEmailAndPassword(
    email: string,
    password: string
  ): Promise<User | null> {
    const bdResponse = await pool.query(
      "SELECT user_id, name, is_admin FROM public.users WHERE email=$1 and password=crypt($2, password);",
      [email, password]
    );
    return bdResponse.rows[0] ?? null;
  }

  async changePassword(
    id: number,
    current: string,
    newPassword: string
  ): Promise<boolean> {
    const bdResponse = await pool.query(
      "UPDATE public.users SET password = crypt($3, gen_salt('bf')) WHERE user_id = $1 AND password = crypt($2, password) RETURNING user_id;",
      [id, current, newPassword]
    );
    const updated = (bdResponse.rowCount ?? 0) > 0;
    return updated;
  }

  async partialUpdate(
    id: number,
    name: string | null,
    email: string | null
  ): Promise<User> {
    let bdResponse;

    if (name && !email) {
      bdResponse = await pool.query(
        "UPDATE public.users SET name = $2 WHERE user_id = $1 RETURNING *;",
        [id, name]
      );
    } else if (email && !name) {
      bdResponse = await pool.query(
        "UPDATE public.users SET email = $2 WHERE user_id = $1 RETURNING *;",
        [id, email]
      );
    } else if (email && name) {
      bdResponse = await pool.query(
        "UPDATE public.users SET name = $2, email = $3 WHERE user_id = $1 RETURNING *;",
        [id, name, email]
      );
    } else {
      throw new Error("Debe proporcionarse al menos un campo para actualizar");
    }

    return bdResponse.rows[0] as User;
  }

  override async getAll(): Promise<User[]> {
    const bdResponse = await pool.query("SELECT * FROM public.users;");
    return bdResponse.rows as User[];
  }

  override async getById(id: number): Promise<User | null> {
    const bdResponse = await pool.query(
      "SELECT * FROM public.users WHERE user_id=$1;",
      [id]
    );
    return bdResponse.rows[0] ?? null;
  }

  override async create(body: User): Promise<User> {
    const bdResponse = await pool.query(
      `INSERT INTO public.users (name, email, password, is_admin, verified)
       VALUES ($1, $2, crypt($3, gen_salt('bf')), $4, $5)
       RETURNING user_id, name, email, is_admin, verified`,
      [
        body.name,
        body.email,
        body.password,
        body.is_admin ?? false,
        body.verified ?? false,
      ]
    );
    return bdResponse.rows[0] as User;
  }

  override async update(body: User): Promise<User | null> {
    const bdResponse = await pool.query(
      `UPDATE public.users
       SET name = $1, email = $2, password = crypt($3, gen_salt('bf'))
       WHERE user_id = $4
       RETURNING user_id, name, email`,
      [body.name, body.email, body.password, body.user_id]
    );
    return bdResponse.rows[0] ?? null;
  }

  override async erase(id: number): Promise<boolean> {
    const bdResponse = await pool.query(
      `DELETE FROM public.users WHERE user_id = $1 RETURNING user_id`,
      [id]
    );

    return (bdResponse.rowCount ?? 0) > 0;
  }
}
