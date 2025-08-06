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
  },
  {
    examples: [
      {
        stock: 35,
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
