import fp from "fastify-plugin";
import jwt, { FastifyJWTOptions } from "@fastify/jwt";
import { juanesUnauthorizedError } from "../../utils/index.js";
import { FastifyReply, FastifyRequest } from "fastify";
import { User } from "../schemas/user.schema.js";

const jwtOptions: FastifyJWTOptions = {
  secret: process.env.FASTIFY_SECRET || "", //El or es porque no puede ser undefined
};

export default fp<FastifyJWTOptions>(async (fastify) => {
  //Recordar que string '' es falsy.
  if (!jwtOptions.secret)
    throw new juanesUnauthorizedError("Falta asignar la clave secreta.");
  fastify.register(jwt, jwtOptions);

  fastify.decorate(
    "authenticate",
    async function (request: FastifyRequest, _reply: FastifyReply) {
      await request.jwtVerify();
    }
  );

  fastify.decorate(
    "authenticateSelf",
    async function (
      request: FastifyRequest & {
        params: { user_id: User["user_id"] };
      },
      _reply: FastifyReply
    ) {
      const payload = (await request.jwtVerify()) as {
        user_id: number;
        is_admin: boolean;
        name: string;
      };

      if (request.params.user_id != payload.user_id) {
        throw new juanesUnauthorizedError("No eres tú.");
      }
    }
  );

  fastify.decorate(
    "authenticateSuplantation",
    async function (
      request: FastifyRequest & {
        params: { user_id: User["user_id"] };
      },
      _reply: FastifyReply
    ) {
      const payload = (await request.jwtVerify()) as {
        user_id: number;
        is_admin: boolean;
        name: string;
        suplantation: boolean;
      };

      if (request.params.user_id != payload.user_id) {
        throw new juanesUnauthorizedError("No eres tú.");
      }

      if (payload.suplantation) {
        throw new juanesUnauthorizedError("No tienes permisos para hacer esto.");
      }
    }
  );

  fastify.decorate(
    "authenticateAdmin",
    async function (request: FastifyRequest, _reply: FastifyReply) {
      const payload = (await request.jwtVerify()) as {
        user_id: number;
        is_admin: boolean;
        name: string;
      };

      if (!payload.is_admin) {
        throw new juanesUnauthorizedError(
          "No eres administrador, no tienes dichos privilegios."
        );
      }
    }
  );
});

declare module "fastify" {
  export interface FastifyInstance {
    authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    authenticateSelf(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    authenticateSuplantation(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    authenticateAdmin(request: FastifyRequest, reply: FastifyReply): Promise<void>;
  }
}
