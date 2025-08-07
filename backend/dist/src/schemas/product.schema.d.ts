import { Static } from "@sinclair/typebox";
export declare const ProductSchema: import("@sinclair/typebox").TObject<{
    product_id: import("@sinclair/typebox").TInteger;
    stock: import("@sinclair/typebox").TInteger;
    description: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    name: import("@sinclair/typebox").TString;
    price: import("@sinclair/typebox").TNumber;
    enabled: import("@sinclair/typebox").TBoolean;
    category: import("@sinclair/typebox").TString;
    picture: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    product_date: import("@sinclair/typebox").TString;
}>;
export type Product = Static<typeof ProductSchema>;
//# sourceMappingURL=product.schema.d.ts.map