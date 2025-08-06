import { Static } from "@sinclair/typebox";
export declare const SaleSchema: import("@sinclair/typebox").TObject<{
    sale_id: import("@sinclair/typebox").TInteger;
    user_id: import("@sinclair/typebox").TInteger;
    date: import("@sinclair/typebox").TOptional<import("@sinclair/typebox").TString>;
    total: import("@sinclair/typebox").TNumber;
    quantity: import("@sinclair/typebox").TInteger;
}>;
export type Sale = Static<typeof SaleSchema>;
//# sourceMappingURL=sale.schema.d.ts.map