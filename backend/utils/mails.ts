import fs from "fs";
import path from "path";
import { FastifyInstance } from "fastify";

export function getHtml(token: string, file: string) {
  const filePath = path.resolve(`utils/` + file + ".html");
  let html = fs.readFileSync(filePath, "utf8");
  html = html.replace(/{{token}}/g, token);
  return html;
}

export function getPurchaseHtml(
  userName: string,
  saleId: number,
  date: string,
  quantity: number,
  total: number,
  products: Array<{
    name: string;
    description: string;
    category: string;
    price: number;
    quantity: number;
  }>
) {
  const filePath = path.resolve(`utils/purchase.html`);
  let html = fs.readFileSync(filePath, "utf8");
  
  const productsHtml = products
    .map(
      (product) => `
    <div style="
      padding: 10px;
      margin: 10px 0;
      border-left: 3px solid #4caf50;
      background-color: #f8f9fa;
    ">
      <h4 style="margin: 0 0 5px 0; color: #333;">${product.name}</h4>
      <p style="margin: 3px 0; color: #666; font-size: 14px;"><strong>Descripción:</strong> ${product.description || 'Sin descripción'}</p>
      <p style="margin: 3px 0; color: #666; font-size: 14px;"><strong>Categoría:</strong> ${product.category}</p>
      <p style="margin: 3px 0; color: #666; font-size: 14px;"><strong>Cantidad:</strong> ${product.quantity} unidades</p>
      <p style="margin: 3px 0; color: #333; font-weight: bold;"><strong>Precio unitario:</strong> $${product.price}</p>
      <p style="margin: 3px 0; color: #4caf50; font-weight: bold;"><strong>Subtotal:</strong> $${(product.price * product.quantity).toFixed(2)}</p>
    </div>`
    )
    .join("");

  html = html.replace(/{{userName}}/g, userName);
  html = html.replace(/{{saleId}}/g, saleId.toString());
  html = html.replace(/{{date}}/g, date);
  html = html.replace(/{{quantity}}/g, quantity.toString());
  html = html.replace(/{{total}}/g, total.toString());
  html = html.replace(/{{productsHtml}}/g, productsHtml);
  
  return html;
}

export function sendEmail(
  instance: FastifyInstance,
  subject: string,
  emailTo: string,
  body: any
) {
  instance.mailer.sendMail({
    from: process.env.user,
    to: emailTo,
    subject: subject,
    html: body,
  });
}
