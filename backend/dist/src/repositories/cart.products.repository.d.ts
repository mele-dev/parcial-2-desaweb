import { Product } from "../schemas/product.schema.js";
export type CartProduct = {
    cart_id: number;
    product_id: number;
    quantity: number;
};
export type CartProductWithDetails = Product & {
    cart_id: number;
    quantity: number;
};
export declare class CartProductRepository {
    addProduct(cart_id: number, product_id: number, quantity: number): Promise<void>;
    updateProductQuantity(cart_id: number, product_id: number, quantity: number): Promise<void>;
    removeProduct(cart_id: number, product_id: number): Promise<void>;
    getProducts(cart_id: number): Promise<CartProduct[]>;
    getProductsWithDetails(cart_id: number): Promise<CartProductWithDetails[]>;
    emptyCart(cart_id: number): Promise<boolean>;
}
//# sourceMappingURL=cart.products.repository.d.ts.map