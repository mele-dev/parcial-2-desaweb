const root = async (fastify) => {
    fastify.route({
        method: "GET",
        url: "/",
        handler: async () => {
            return { root: true };
        },
        wsHandler: (ws) => {
            ws.send("hola cliente");
            fastify.websocketServer.clients.forEach((client) => {
                client.send(`la cantidad de clientes es: ${fastify.websocketServer.clients.size}`);
            });
        },
    });
};
export default root;
//# sourceMappingURL=root.js.map