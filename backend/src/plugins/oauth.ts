import { fastifyPlugin } from "fastify-plugin";
import { fastifyOauth2, OAuth2Namespace } from "@fastify/oauth2";

export default fastifyPlugin(async (fastify) => {
  fastify.register(fastifyOauth2, {
    name: "googleOAuth2",
    scope: ["profile", "email"],
    credentials: {
      client: {
        id: process.env.GOOGLE_CLIENT_ID!,
        secret: process.env.GOOGLE_CLIENT_SECRET!,
      },
      auth: fastifyOauth2.GOOGLE_CONFIGURATION,
    },
    startRedirectPath: "/auth/google",
    callbackUri: "http://localhost/backend/auth/google/callback",
  });
});

declare module "fastify" {
  interface FastifyInstance {
    googleOAuth2: OAuth2Namespace;
  }
}
