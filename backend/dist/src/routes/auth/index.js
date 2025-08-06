import { UserSchema } from "../../schemas/user.schema.js";
import { Type } from "@sinclair/typebox";
import * as usersService from "../../services/users-service.js";
import { UserRepository } from "../../repositories/user.repository.js";
import { getHtml, sendEmail } from "../../../utils/mails.js";
import { juanesBadRequestError, juanesNotFoundError, } from "../../../utils/index.js";
let loginCounter = 0;
const authRoutes = async (fastify, _opts) => {
    fastify.post("/login", {
        schema: {
            body: Type.Pick(UserSchema, ["email", "password"]),
            response: {
                200: Type.Object({
                    token: Type.String(),
                    user_id: Type.Integer(),
                }),
                401: Type.Object({
                    message: Type.String(), // unauthorized
                }),
            },
            summary: "Login.",
            description: "Ruta para loguearse con email y contraseña.",
            tags: ["Auth"],
        },
        handler: async function (request, _reply) {
            const body = request.body;
            const userRepo = new UserRepository();
            const user = await usersService.login(userRepo, body.email, body.password);
            const payload = {
                user_id: user.user_id,
                is_admin: user.is_admin,
                name: user.name,
            };
            const opts = {
                expiresIn: "8h",
                notBefore: 0,
            };
            const token = fastify.jwt.sign(payload, opts);
            loginCounter++;
            fastify.websocketServer.clients.forEach((client) => {
                client.send(`login ${loginCounter}`);
            });
            return {
                token,
                user_id: user.user_id,
            };
        },
    });
    fastify.post("/login-suplantation", {
        schema: {
            body: Type.Pick(UserSchema, ["user_id"]),
            response: {
                200: Type.Object({
                    token: Type.String(),
                    user_id: Type.Integer(),
                }),
                401: Type.Object({
                    message: Type.String(),
                }),
                403: Type.Object({
                    message: Type.String(),
                }),
                404: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Login suplantación.",
            description: "Ruta para que un admin suplante la sesión de un usuario normal. Solo requiere el user_id del usuario a suplantar.",
            tags: ["Auth"],
        },
        onRequest: [fastify.authenticateAdmin],
        handler: async function (request, _reply) {
            const body = request.body;
            const userRepo = new UserRepository();
            const userToSuplant = await userRepo.getById(body.user_id);
            if (!userToSuplant) {
                throw new juanesNotFoundError("Usuario a suplantar no encontrado.");
            }
            if (userToSuplant.is_admin) {
                throw new juanesBadRequestError("No se puede suplantar a un administrador.");
            }
            const payload = {
                user_id: userToSuplant.user_id,
                is_admin: userToSuplant.is_admin,
                name: userToSuplant.name,
                suplantation: true,
            };
            const opts = {
                expiresIn: "8h",
                notBefore: 0,
            };
            const token = fastify.jwt.sign(payload, opts);
            loginCounter++;
            fastify.websocketServer.clients.forEach((client) => {
                client.send(`login ${loginCounter}`);
            });
            return {
                token,
                user_id: userToSuplant.user_id,
            };
        },
    });
    fastify.post("/forgot-password", {
        schema: {
            body: Type.Object({
                email: Type.String(),
            }),
            response: {
                200: Type.Object({
                    message: Type.String(),
                }),
                400: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Solicitar recuperación de contraseña.",
            description: "Envía un email con instrucciones para recuperar la contraseña.",
            tags: ["Auth"],
        },
    }, async (request, reply) => {
        const { email } = request.body;
        const userRepo = new UserRepository();
        const user = await userRepo.findByEmail(email);
        if (!user) {
            throw new juanesNotFoundError(`Usuario no encontrado.`);
        }
        try {
            const token = fastify.jwt.sign({
                email: email,
            }, { expiresIn: "15m" });
            const htmlDoc = getHtml(token, "password");
            sendEmail(fastify, "Reseteo de contraseña.", email, htmlDoc);
            return reply.status(200).send({
                message: "Ingresa a tu correo para continuar con el proceso.",
            });
        }
        catch (e) {
            throw new juanesBadRequestError(e.message);
        }
    });
    fastify.post("/reset-password", {
        schema: {
            body: Type.Object({
                token: Type.String(),
                newPassword: Type.String(),
            }),
            response: {
                200: Type.Object({
                    message: Type.String(),
                }),
                400: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Resetear contraseña.",
            description: "Cambia la contraseña usando un token de recuperación.",
            tags: ["Auth"],
        },
    }, async (request, reply) => {
        const { token, newPassword } = request.body;
        const payload = fastify.jwt.verify(token);
        const userRepo = new UserRepository();
        const result = userRepo.resetPassword(payload.email, newPassword);
        if (!result) {
            throw new juanesBadRequestError("Email invalido.");
        }
        return reply.status(200).send({ message: "Su contraseña fue cambiada." });
    });
    fastify.get("/google/callback", {
        schema: {
            response: {
                // 200: Type.Object({
                //   token: Type.String(),
                //   user_id: Type.Integer(),
                // }),
                400: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Callback de login con Google.",
            description: "Maneja el callback después de autenticación con Google.",
            tags: ["Auth"],
        },
    }, async (request, reply) => {
        try {
            const token = await fastify.googleOAuth2.getAccessTokenFromAuthorizationCodeFlow(request);
            const userInfo = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
                headers: {
                    Authorization: `Bearer ${token.token.access_token}`,
                },
            }).then((res) => res.json());
            const userRepo = new UserRepository();
            let user = await userRepo.findByEmail(userInfo.email);
            if (!user) {
                user = await userRepo.createForGoogle(userInfo.name, userInfo.email, userInfo.verified_email);
            }
            const payload = {
                user_id: user.user_id,
                is_admin: user.is_admin,
                name: user.name,
            };
            const opts = {
                expiresIn: "8h",
                notBefore: 0,
            };
            const jwtToken = fastify.jwt.sign(payload, opts);
            // return reply.status(200).send({
            //   token: jwtToken,
            //   user_id: user.user_id,
            // });
            loginCounter++;
            fastify.websocketServer.clients.forEach((client) => {
                client.send(`login ${loginCounter}`);
            });
            reply.redirect(`http://localhost/auth-google?token=${jwtToken}&user_id=${user?.user_id}`);
        }
        catch (err) {
            request.log.error(err);
            return reply.status(400).send({
                message: "Error al autenticar con Google.",
            });
        }
    });
};
export default authRoutes;
//# sourceMappingURL=index.js.map