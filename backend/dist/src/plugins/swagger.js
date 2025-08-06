import fp from "fastify-plugin";
import { SwaggerTheme, SwaggerThemeNameEnum } from "swagger-themes";
import swaggerPlugin from "@fastify/swagger";
import swaggerUI from "@fastify/swagger-ui";
async function swagger(fastify, _opts) {
    await fastify.register(swaggerPlugin, {
        openapi: {
            info: {
                title: "Soleil API",
                description: "Proyecto Equipo 4",
                version: "1.0.0",
            },
            servers: [
                {
                    url: "/backend",
                    description: "Proxy Nginx con prefijo /backend",
                },
            ],
            components: {
                securitySchemes: {
                    bearerAuth: {
                        type: "http",
                        scheme: "bearer",
                        bearerFormat: "JWT",
                    },
                },
            },
            security: [{ bearerAuth: [] }],
            tags: [
                {
                    name: "Auth",
                    description: "Endpoints related to user authentication and login.",
                },
                {
                    name: "Products",
                    description: "Endpoints for managing product data.",
                },
                {
                    name: "Users",
                    description: "Endpoints for user account management.",
                },
                {
                    name: "Carts",
                    description: "Endpoints for managing user shopping carts and their contents.",
                },
            ],
        },
    });
    await fastify.register(swaggerUI, {
        routePrefix: "/documentation",
        uiConfig: { docExpansion: "list" },
        theme: {
            title: "Soleil API documentation",
            css: [
                {
                    filename: "theme.css",
                    content: new SwaggerTheme().getBuffer(SwaggerThemeNameEnum.DRACULA),
                },
            ],
        },
    });
}
export default fp(swagger);
//# sourceMappingURL=swagger.js.map