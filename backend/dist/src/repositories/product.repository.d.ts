import { CrudRepository } from "./crud.repository.js";
import { Product } from "../schemas/product.schema.js";
export declare class ProductRepository extends CrudRepository<Product> {
    getAll(): Promise<Product[]>;
    getHotProducts(): Promise<Product[]>;
    getById(id: number): Promise<Product | null>;
    create(body: Product): Promise<Product>;
    update(body: Product): Promise<Product | null>;
    erase(id: number): Promise<boolean>;
    findAvailables(filters: {
        q?: string;
        category?: string;
        minPrice?: number;
        maxPrice?: number;
    }): Promise<Product[]>;
}
//# sourceMappingURL=product.repository.d.ts.map