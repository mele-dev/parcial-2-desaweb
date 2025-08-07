import { Static } from "@sinclair/typebox";
export declare const CartSchema: import("@sinclair/typebox").TObject<{
    user_id: import("@sinclair/typebox").TInteger;
    cart_id: import("@sinclair/typebox").TInteger;
    quantity: import("@sinclair/typebox").TInteger;
    products: import("@sinclair/typebox").TArray<import("@sinclair/typebox").TObject<{
        product_id: import("@sinclair/typebox").TInteger;
        stock: import("@sinclair/typebox").TInteger;
        description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        name: import("@sinclair/typebox").TString;
        price: import("@sinclair/typebox").TNumber;
        enabled: import("@sinclair/typebox").TBoolean;
        category: import("@sinclair/typebox").TString;
        picture: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
        product_date: import("@sinclair/typebox").TString;
    }>>;
}>;
export type Cart = Static<typeof CartSchema>;
//# sourceMappingURL=cart.schema.d.ts.map