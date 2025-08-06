import fp from "fastify-plugin";
import jwt from "@fastify/jwt";
import { juanesUnauthorizedError } from "../../utils/index.js";
const jwtOptions = {
    secret: process.env.FASTIFY_SECRET || "", //El or es porque no puede ser undefined
};
export default fp(async (fastify) => {
    //Recordar que string '' es falsy.
    if (!jwtOptions.secret)
        throw new juanesUnauthorizedError("Falta asignar la clave secreta.");
    fastify.register(jwt, jwtOptions);
    fastify.decorate("authenticate", async function (request, _reply) {
        await request.jwtVerify();
    });
    fastify.decorate("authenticateSelf", async function (request, _reply) {
        const payload = (await request.jwtVerify());
        if (request.params.user_id != payload.user_id) {
            throw new juanesUnauthorizedError("No eres tú.");
        }
    });
    fastify.decorate("authenticateSuplantation", async function (request, _reply) {
        const payload = (await request.jwtVerify());
        if (request.params.user_id != payload.user_id) {
            throw new juanesUnauthorizedError("No eres tú.");
        }
        if (payload.suplantation) {
            throw new juanesUnauthorizedError("No tienes permisos para hacer esto.");
        }
    });
    fastify.decorate("authenticateAdmin", async function (request, _reply) {
        const payload = (await request.jwtVerify());
        if (!payload.is_admin) {
            throw new juanesUnauthorizedError("No eres administrador, no tienes dichos privilegios.");
        }
    });
});
//# sourceMappingURL=jwt.js.map