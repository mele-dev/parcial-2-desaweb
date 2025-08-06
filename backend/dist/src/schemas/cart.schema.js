import { Type } from "@sinclair/typebox";
import { ProductSchema } from "./product.schema.js";
export const CartSchema = Type.Object({
    user_id: Type.Integer(),
    cart_id: Type.Integer(),
    quantity: Type.Integer(),
    products: Type.Array(ProductSchema),
}, {
    description: "Carrito de compras con cantidad y productos",
    examples: [
        {
            user_id: 2,
            cart_id: 5,
            quantity: 3,
            products: [
                {
                    product_id: 1,
                    stock: 10,
                    name: "Sombrero",
                    price: 9.99,
                    enabled: true,
                    category: "Accesorios",
                },
            ],
        },
    ],
});
//# sourceMappingURL=cart.schema.js.map