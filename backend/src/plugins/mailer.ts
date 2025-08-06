import fp from "fastify-plugin";
import nodemailer from "nodemailer";

export default fp(async (fastify) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.MAIL_USER,
      pass: process.env.MAIL_PASS,
    },
  });

  fastify.decorate("mailer", transporter);
});

declare module "fastify" {
  interface FastifyInstance {
    mailer: any;
  }
}
