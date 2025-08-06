import { FastifyJWTOptions } from "@fastify/jwt";
declare const _default: import("fastify").FastifyPluginCallback<FastifyJWTOptions, import("fastify").RawServerDefault, import("fastify").FastifyTypeProviderDefault, import("fastify").FastifyBaseLogger>;
export default _default;
declare module "fastify" {
    interface FastifyInstance {
        authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void>;
        authenticateSelf(request: FastifyRequest, reply: FastifyReply): Promise<void>;
        authenticateSuplantation(request: FastifyRequest, reply: FastifyReply): Promise<void>;
        authenticateAdmin(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    }
}
//# sourceMappingURL=jwt.d.ts.map