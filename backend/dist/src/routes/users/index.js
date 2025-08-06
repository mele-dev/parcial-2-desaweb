import { UserSchema } from "../../schemas/user.schema.js";
import { Type } from "@sinclair/typebox";
import { UserRepository } from "../../repositories/user.repository.js";
import { juanesBadRequestError, juanesConflictError, juanesNotFoundError, } from "../../../utils/index.js";
import { getHtml, sendEmail } from "../../../utils/mails.js";
import { SaleSchema } from "../../schemas/sale.schema.js";
import { SaleRepository } from "../../repositories/sale.repository.js";
import { ProductSchema } from "../../schemas/product.schema.js";
let userCounter = 0;
const userRoutes = async (fastify, _opts) => {
    fastify.post("/", {
        schema: {
            body: Type.Omit(UserSchema, ["user_id"]),
            response: {
                201: Type.Object({
                    user: Type.Omit(UserSchema, ["password"]),
                    message: Type.String(),
                }),
                400: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Registrar usuario.",
            description: "Ruta para registrar un nuevo usuario.",
            tags: ["Users"],
        },
    }, async (request, reply) => {
        const body = request.body;
        const repo = new UserRepository();
        try {
            const created = await repo.create({
                ...body,
                is_admin: false,
                verified: false,
            });
            const token = fastify.jwt.sign({
                email: body.email,
            }, { expiresIn: "15m" });
            const htmlDoc = getHtml(token, "email");
            sendEmail(fastify, "Verificación de cuenta.", body.email, htmlDoc);
            return reply
                .status(201)
                .send({ user: created, message: "Usuario registrado exitosamente." });
        }
        catch (err) {
            if (err?.code === "23505") {
                // se supone que es un duplicate key
                throw new juanesConflictError("Correo ya registrado.");
            }
            throw new juanesBadRequestError(err.message);
        }
    });
    fastify.get("/:user_id", {
        schema: {
            params: Type.Object({
                user_id: Type.Integer(),
            }),
            response: {
                200: Type.Omit(UserSchema, ["password"]),
                404: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Obtener información de usuario.",
            description: "Devuelve la información personal de un usuario por su ID.",
            tags: ["Users"],
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id } = request.params;
        const userRepo = new UserRepository();
        const result = await userRepo.getById(user_id);
        if (!result) {
            throw new juanesNotFoundError("Usuario no encontrado.");
        }
        return reply.status(200).send(result);
    });
    fastify.put("/:user_id", {
        schema: {
            params: Type.Object({
                user_id: Type.Integer(),
            }),
            body: Type.Partial(Type.Pick(UserSchema, ["name", "email"])),
            response: {
                200: Type.Object({
                    user: Type.Omit(UserSchema, ["password"]),
                    message: Type.String(),
                }),
                400: Type.Object({
                    message: Type.String(),
                }),
                404: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Editar información personal.",
            description: "Actualiza el nombre y/o email del usuario.",
            tags: ["Users"],
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id } = request.params;
        const { name, email } = request.body;
        const userRepo = new UserRepository();
        const result = await userRepo.partialUpdate(user_id, name, email);
        if (!result) {
            throw new juanesConflictError("Correo ocupado.");
        }
        userCounter++;
        fastify.websocketServer.clients.forEach((client) => {
            client.send(`usuario ${userCounter}`);
            client.send(`login ${userCounter}`);
        });
        return reply
            .status(200)
            .send({ user: result, message: "Datos actualizados correctamente." });
    });
    fastify.delete("/:user_id", {
        schema: {
            params: Type.Object({
                user_id: Type.Integer(),
            }),
            response: {
                204: Type.Object({
                    message: Type.String(),
                }),
                404: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Borrar cuenta de usuario.",
            description: "Elimina la cuenta y datos personales del usuario.",
            tags: ["Users"],
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id } = request.params;
        const userRepo = new UserRepository();
        const result = await userRepo.erase(user_id);
        if (!result) {
            throw new juanesNotFoundError("Usuario no encontrado.");
        }
        return reply
            .status(204)
            .send({ message: "Usuario borrado correctamente." });
    });
    fastify.put("/:user_id/password", {
        schema: {
            params: Type.Object({
                user_id: Type.Integer(),
            }),
            body: Type.Object({
                currentPassword: Type.String(),
                newPassword: Type.String(),
            }),
            response: {
                200: Type.Object({
                    message: Type.String(),
                }),
                400: Type.Object({
                    message: Type.String(),
                }),
                401: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Cambiar contraseña.",
            description: "Actualiza la contraseña del usuario desde su perfil.",
            tags: ["Users"],
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id } = request.params;
        const { currentPassword, newPassword } = request.body;
        const userRepo = new UserRepository();
        const result = await userRepo.changePassword(user_id, currentPassword, newPassword);
        if (!result) {
            return reply
                .status(400)
                .send({ message: "Contraseña actual incorrecta." });
        }
        return reply
            .status(200)
            .send({ message: "Se ha cambiado su contraseña." });
    });
    fastify.get("/", {
        schema: {
            response: {
                200: Type.Array(Type.Omit(UserSchema, ["password"])),
            },
            summary: "Obtener usuarios.",
            description: "Ruta para obtener listado de todos los usuarios.",
            tags: ["Users"],
        },
        onRequest: [fastify.authenticateAdmin],
    }, async (_request, reply) => {
        const userRepo = new UserRepository();
        const users = await userRepo.getAll();
        if (users.length === 0) {
            return reply.status(204).send();
        }
        const userWithoutPass = users.map(({ password, ...rest }) => rest);
        return reply.status(200).send(userWithoutPass);
    });
    fastify.get("/verify-account", {
        schema: {
            querystring: Type.Object({ token: Type.String() }),
            response: {
                200: Type.Object({
                    user: Type.Pick(UserSchema, ["user_id", "email", "verified"]),
                    message: Type.String(),
                }),
            },
            summary: "Verificar cuenta.",
            description: "Ruta para verificar la cuenta del usuario validando token enviado por correo.",
            tags: ["Users"],
        },
    }, async (request, reply) => {
        const { token } = request.query;
        const payload = fastify.jwt.verify(token);
        const userRepo = new UserRepository();
        const result = await userRepo.verifyAccount(payload.email);
        fastify.log.fatal(result);
        if (!result) {
            throw new juanesBadRequestError(`Token inválido o usuario no encontrado.`);
        }
        const user = await userRepo.getById(result.user_id);
        return reply
            .status(200)
            .send({ user: user, message: `Cuenta verificada con éxito.` });
    });
    fastify.get("/:user_id/purchases", {
        schema: {
            response: {
                200: Type.Array(Type.Object({
                    sale: SaleSchema,
                    products: Type.Array(Type.Pick(ProductSchema, ["name", "price"])),
                })),
            },
            summary: "Obtener historial de compras del usuario.",
            description: "Ruta para obtener todas las compras realizadas por un usuario a traves de su ID.",
            tags: ["Users"],
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id } = request.params;
        const saleRepo = new SaleRepository();
        const queryResult = await saleRepo.getAllForUsers(user_id);
        fastify.log.fatal(queryResult);
        if (!queryResult) {
            throw new juanesBadRequestError(`No se pudieron obtener compras realizadas por el usuario con ID: ${user_id}`);
        }
        const formated = [];
        queryResult.forEach((row) => {
            const existing = formated.find((s) => s.sale.sale_id === row.sale_id);
            const product = {
                name: row.name_snapshot,
                price: row.unit_price_snapshot,
            };
            if (existing) {
                existing.products.push(product);
            }
            else {
                formated.push({
                    sale: {
                        sale_id: row.sale_id,
                        user_id: row.user_id,
                        date: row.date,
                        total: row.total,
                        quantity: row.quantity,
                    },
                    products: [product],
                });
            }
        });
        return reply.status(200).send(formated);
    });
    fastify.get("/allSales", {
        schema: {
            response: {
                200: Type.Array(Type.Object({
                    sale: SaleSchema,
                    madeBy: Type.Pick(UserSchema, ["email", "user_id", "name"]),
                    products: Type.Array(Type.Pick(ProductSchema, ["name", "price"])),
                })),
            },
            summary: "Obtener todas las ventas realizadas.",
            description: "Ruta para obtener el historial completo de ventas realizadas por todos los usuarios del sistema.",
            tags: ["Users"],
        },
        onRequest: [fastify.authenticateAdmin],
    }, async (_request, reply) => {
        const saleRepo = new SaleRepository();
        const queryResult = await saleRepo.getSalesWithUsers();
        if (!queryResult) {
            throw new juanesBadRequestError(`No se pudieron obtener las ventas.`);
        }
        const formated = [];
        queryResult.forEach((row) => {
            const existing = formated.find((s) => s.sale.sale_id === row.sale_id);
            const product = {
                name: row.name_snapshot,
                price: row.unit_price_snapshot,
            };
            if (existing) {
                existing.products.push(product);
            }
            else {
                formated.push({
                    sale: {
                        sale_id: row.sale_id,
                        user_id: row.user_id,
                        date: row.date,
                        total: row.total,
                        quantity: row.quantity,
                    },
                    madeBy: {
                        name: row.name,
                        email: row.email,
                        user_id: row.user_id
                    },
                    products: [product],
                });
            }
        });
        return reply.status(200).send(formated);
    });
};
export default userRoutes;
//# sourceMappingURL=index.js.map