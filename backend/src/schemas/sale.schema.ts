import { Type, Static } from "@sinclair/typebox";

export const SaleSchema = Type.Object(
  {
    sale_id: Type.Integer(),
    user_id: Type.Integer(),
    date: Type.Optional(Type.String({ format: "date" })),
    total: Type.Number(),
    quantity: Type.Integer(),
  },
  {
    examples: [
      {
        sale_id: 1,
        user_id: 1,
        date: "2025-07-18",
        total: 74.97,
        quantity: 3,
      },
    ],
  }
);


export type Sale = Static<typeof SaleSchema>;
