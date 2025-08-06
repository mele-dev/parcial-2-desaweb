export type Cart = {
    cart_id: number;
    user_id: number;
};
export declare class CartRepository {
    findByUserId(user_id: number): Promise<Cart | null>;
    create(user_id: number): Promise<Cart>;
    delete(cart_id: number): Promise<void>;
}
//# sourceMappingURL=cart.repository.d.ts.map