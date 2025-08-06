import { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { WebSocket } from "ws";

const root: FastifyPluginAsyncTypebox = async (fastify): Promise<void> => {
  fastify.route({
    method: "GET",
    url: "/",
    handler: async () => {
      return { root: true };
    },
    wsHandler: (ws: WebSocket) => {
      ws.send("hola cliente");

      fastify.websocketServer.clients.forEach((client) => {
        client.send(
          `la cantidad de clientes es: ${fastify.websocketServer.clients.size}`
        );
      });
    },
  });
};

export default root;