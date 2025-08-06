import { FastifyInstance } from "fastify";
export declare function getHtml(token: string, file: string): string;
export declare function getPurchaseHtml(userName: string, saleId: number, date: string, quantity: number, total: number, products: Array<{
    name: string;
    description: string;
    category: string;
    price: number;
    quantity: number;
}>): string;
export declare function sendEmail(instance: FastifyInstance, subject: string, emailTo: string, body: any): void;
//# sourceMappingURL=mails.d.ts.map