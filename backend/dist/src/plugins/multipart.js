import fp from "fastify-plugin";
import multipart from "@fastify/multipart";
export default fp(async (fastify) => {
    fastify.register(multipart, {
        limits: {
            fieldNameSize: 100,
            fieldSize: 100,
            fields: 10,
            fileSize: 1000000,
            files: 1,
            headerPairs: 2000,
            parts: 1000,
        },
    });
});
//# sourceMappingURL=multipart.js.map