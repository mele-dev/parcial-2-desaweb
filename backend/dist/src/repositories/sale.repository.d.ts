import { CrudRepository } from "./crud.repository.js";
import { Sale } from "../schemas/sale.schema.js";
import { CartProductWithDetails } from "./cart.products.repository.js";
export declare class SaleRepository extends CrudRepository<Sale> {
    getAll(): Promise<{
        date?: string;
        sale_id: number;
        user_id: number;
        total: number;
        quantity: number;
    }[]>;
    getAllForUsers(userId: number): Promise<any[]>;
    createSaleTransaction(body: Sale, products: CartProductWithDetails[]): Promise<{
        success: boolean;
        saleId: any;
    } | {
        success: boolean;
        saleId?: never;
    }>;
    getSalesWithUsers(): Promise<any[]>;
    findSalesByUserId(user_id: number): Promise<Sale[]>;
    getById(id: number): Promise<Sale | null>;
    create(body: Sale): Promise<Sale>;
    update(body: Sale): Promise<Sale | null>;
    erase(id: number): Promise<boolean>;
}
//# sourceMappingURL=sale.repository.d.ts.map