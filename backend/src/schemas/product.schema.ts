import { Type, Static } from "@sinclair/typebox";

export const ProductSchema = Type.Object(
  {
    product_id: Type.Integer(),
    stock: Type.Integer(),
    description: Type.Optional(Type.String()),
    name: Type.String({ maxLength: 50 }),
    price: Type.Number(),
    enabled: Type.Boolean({ default: true }),
    category: Type.String({ maxLength: 50 }),
    picture: Type.Optional(Type.String()),
    product_date: Type.String({ maxLength: 10 }),
  },
  {
    examples: [
      {
        stock: 35,
        product_date: '2025-08-06',
        description:
          "Bronceador FPS 30 resistente al agua, ideal para todo tipo de piel.",
        name: "Bronceador Solar FPS 30",
        price: 24.99,
        enabled: true,
        category: "Proteccion Solar",
        picture: "http://localhost/backend/products/soleil-sunblock-50+/picture",
      }
    ],
  }
);

export type Product = Static<typeof ProductSchema>;
