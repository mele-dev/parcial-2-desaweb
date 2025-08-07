import { Type } from "@sinclair/typebox";
import { ProductSchema } from "../../../schemas/product.schema.js";
import { CartSchema } from "../../../schemas/cart.schema.js";
import { CartRepository } from "../../../repositories/cart.repository.js";
import { CartProductRepository } from "../../../repositories/cart.products.repository.js";
import { ProductRepository } from "../../../repositories/product.repository.js";
import { SaleRepository } from "../../../repositories/sale.repository.js";
import { UserRepository } from "../../../repositories/user.repository.js";
import { juanesBadRequestError, juanesConflictError, juanesNotFoundError, } from "../../../../utils/index.js";
import { getPurchaseHtml, sendEmail } from "../../../../utils/mails.js";
let cartCounter = 0;
const cartsRoutes = async (fastify, _opts) => {
    fastify.get("/:user_id", {
        schema: {
            params: Type.Object({
                user_id: Type.Integer(),
            }),
            response: {
                200: CartSchema,
                404: Type.Object({
                    message: Type.String(),
                }),
            },
            tags: ["Carts"],
            summary: "Obtener carrito de un usuario.",
            description: "Devuelve el carrito y los productos del usuario dado por su ID.",
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id } = request.params;
        const cartRepo = new CartRepository();
        const cartProductRepo = new CartProductRepository();
        const productRepo = new ProductRepository();
        const cart = await cartRepo.findByUserId(user_id);
        if (!cart) {
            throw new juanesNotFoundError("Carrito no encontrado.");
        }
        const cartProducts = await cartProductRepo.getProducts(cart.cart_id);
        const products = await Promise.all(cartProducts.map(async (cp) => {
            const prod = await productRepo.getById(cp.product_id);
            return prod;
        }));
        // esto lo que hace es sumar la cantidad de productos que hay en el carrito
        // o sea, si hay 2 productos de 3 unidades cada uno, el total es 6
        const totalQuantity = cartProducts.reduce((sum, cp) => sum + cp.quantity, 0);
        return reply.status(200).send({
            user_id,
            cart_id: cart.cart_id,
            quantity: totalQuantity,
            products,
        });
    });
    fastify.post("/:user_id", {
        schema: {
            params: Type.Object({ user_id: Type.Integer() }),
            body: Type.Object({
                product_id: Type.Integer(),
                quantity: Type.Integer(),
            }),
            response: {
                200: CartSchema,
                404: Type.Object({
                    message: Type.String(),
                }), // carrito o producto no encontrado
            },
            tags: ["Carts"],
            summary: "Agregar producto al carrito del usuario",
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id } = request.params;
        const { product_id, quantity } = request.body;
        const cartRepo = new CartRepository();
        const cartProductRepo = new CartProductRepository();
        const productRepo = new ProductRepository();
        // verificamos que el producto existe
        const productExists = await productRepo.getById(product_id);
        if (!productExists) {
            throw new juanesNotFoundError("Producto no encontrado.");
        }
        let cart = await cartRepo.findByUserId(user_id);
        if (!cart) {
            cart = await cartRepo.create(user_id);
        }
        cartCounter++;
        fastify.websocketServer.clients.forEach((client) => {
            client.send(`carrito ${cartCounter}`);
        });
        await cartProductRepo.addProduct(cart.cart_id, product_id, quantity);
        const cartProducts = await cartProductRepo.getProducts(cart.cart_id);
        const products = await Promise.all(cartProducts.map(async (cp) => {
            const prod = await productRepo.getById(cp.product_id);
            return prod;
        }));
        // esto lo que hace es sumar la cantidad de productos que hay en el carrito
        // o sea, si hay 2 productos de 3 unidades cada uno, el total es 6
        const totalQuantity = cartProducts.reduce((sum, cp) => sum + cp.quantity, 0);
        return reply.status(200).send({
            user_id,
            cart_id: cart.cart_id,
            quantity: totalQuantity,
            products,
        });
    });
    fastify.delete("/:user_id/:product_id", {
        schema: {
            params: Type.Object({
                user_id: Type.Integer(),
                product_id: Type.Integer(),
            }),
            response: {
                200: Type.Object({
                    message: Type.String(),
                }),
                404: Type.Object({
                    message: Type.String(),
                }),
            },
            tags: ["Carts"],
            summary: "Eliminar producto del carrito del usuario",
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id, product_id } = request.params;
        const cartRepo = new CartRepository();
        const cartProductRepo = new CartProductRepository();
        const cart = await cartRepo.findByUserId(user_id);
        if (!cart) {
            throw new juanesNotFoundError("Carrito no encontrado.");
        }
        await cartProductRepo.removeProduct(cart.cart_id, product_id);
        cartCounter++;
        fastify.websocketServer.clients.forEach((client) => {
            client.send(`borrado ${cartCounter}`);
        });
        return reply
            .status(200)
            .send({ message: "Producto eliminado del carrito." });
    });
    fastify.put("/:user_id/:product_id", {
        schema: {
            params: Type.Object({
                user_id: Type.Integer(),
                product_id: Type.Integer(),
            }),
            body: Type.Object({
                quantity: Type.Integer({ minimum: 1 }),
            }),
            response: {
                200: CartSchema,
                404: Type.Object({
                    message: Type.String(),
                }), // carrito o producto no encontrado
            },
            tags: ["Carts"],
            summary: "Actualizar cantidad de un producto en el carrito",
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id, product_id } = request.params;
        const { quantity } = request.body;
        const cartRepo = new CartRepository();
        const cartProductRepo = new CartProductRepository();
        const productRepo = new ProductRepository();
        const cart = await cartRepo.findByUserId(user_id);
        if (!cart) {
            throw new juanesNotFoundError("Carrito no encontrado.");
        }
        const productExists = await productRepo.getById(product_id);
        if (!productExists) {
            throw new juanesNotFoundError("Producto no encontrado.");
        }
        await cartProductRepo.updateProductQuantity(cart.cart_id, product_id, quantity);
        const cartProducts = await cartProductRepo.getProducts(cart.cart_id);
        const products = await Promise.all(cartProducts.map(async (cp) => {
            const prod = await productRepo.getById(cp.product_id);
            return prod;
        }));
        // esto lo que hace es sumar la cantidad de productos que hay en el carrito
        // o sea, si hay 2 productos distintos de 3 unidades cada uno, el total es 6
        const totalQuantity = cartProducts.reduce((sum, cp) => sum + cp.quantity, 0);
        cartCounter++;
        fastify.websocketServer.clients.forEach((client) => {
            client.send(`new quantity ${quantity}`);
        });
        return reply.status(200).send({
            user_id,
            cart_id: cart.cart_id,
            quantity: totalQuantity,
            products,
        });
    });
    fastify.delete("/:user_id", {
        schema: {
            params: Type.Object({
                user_id: Type.Integer(),
            }),
            response: {
                204: Type.Object({
                    message: Type.String(),
                }),
                404: Type.Object({
                    message: Type.String(),
                }),
            },
            tags: ["Carts"],
            summary: "Vaciar carrito del usuario.",
            description: "Actualiza el carrito del usuario para eliminar todos los productos.",
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id } = request.params;
        const cartRepo = new CartRepository();
        const cartProductRepo = new CartProductRepository();
        const currentCart = await cartRepo.findByUserId(user_id);
        if (!currentCart) {
            throw new juanesNotFoundError("Carrito no encontrado.");
        }
        const result = await cartProductRepo.emptyCart(currentCart.cart_id);
        if (!result) {
            throw new juanesConflictError("Ocurrió un error inesperado.");
        }
        cartCounter++;
        fastify.websocketServer.clients.forEach((client) => {
            client.send(`compras carrito ${cartCounter}`);
        });
        reply.status(204).send({ message: "Carrito vaciado correctamente." });
    });
    fastify.get("/:user_id/summary", {
        schema: {
            params: Type.Object({
                user_id: Type.Integer(),
            }),
            response: {
                200: Type.Object({
                    totalItems: Type.Integer(),
                    totalPrice: Type.Number(),
                    products: Type.Array(Type.Intersect([
                        ProductSchema,
                        Type.Object({
                            cart_id: Type.Integer(),
                            quantity: Type.Integer(),
                            product_date: Type.String(),
                        }),
                    ])),
                }),
                404: Type.Object({
                    message: Type.String(),
                }),
            },
            tags: ["Carts"],
            summary: "Obtener resumen de compra.",
            description: "Devuelve un resumen del carrito antes de confirmar el pago.",
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id } = request.params;
        const cartRepo = new CartRepository();
        const cartProductRepo = new CartProductRepository();
        const currentCart = await cartRepo.findByUserId(user_id);
        if (!currentCart) {
            throw new juanesNotFoundError("Carrito no encontrado.");
        }
        const cartProducts = await cartProductRepo.getProductsWithDetails(currentCart.cart_id);
        const totalItems = cartProducts.reduce((sum, cp) => sum + cp.quantity, 0);
        const totalPrice = cartProducts.reduce((sum, p) => sum + p.price * p.quantity, 0);
        return reply.status(200).send({
            totalItems,
            totalPrice,
            products: cartProducts,
        });
    });
    fastify.post("/:user_id/checkout", {
        schema: {
            params: Type.Object({
                user_id: Type.Integer(),
            }),
            response: {
                201: Type.Object({
                    message: Type.String(),
                    sale_id: Type.Integer(),
                    total: Type.Number(),
                    quantity: Type.Integer(),
                }),
                404: Type.Object({
                    message: Type.String(),
                }),
                400: Type.Object({
                    message: Type.String(),
                }),
            },
            tags: ["Carts"],
            summary: "Finalizar compra del carrito",
            description: "Procesa la compra del carrito actual del usuario, crea una venta y vacía el carrito.",
        },
        onRequest: [fastify.authenticateSelf],
    }, async (request, reply) => {
        const { user_id } = request.params;
        const cartRepo = new CartRepository();
        const cartProductRepo = new CartProductRepository();
        const saleRepo = new SaleRepository();
        const userRepo = new UserRepository();
        //const productRepo = new ProductRepository();
        const currentCart = await cartRepo.findByUserId(user_id);
        if (!currentCart) {
            throw new juanesNotFoundError("Carrito no encontrado.");
        }
        const cartProducts = await cartProductRepo.getProductsWithDetails(currentCart.cart_id);
        if (cartProducts.length === 0) {
            throw new juanesBadRequestError("No se puede finalizar compra con un carrito vacío.");
        }
        // chequear stock
        // for (const product of cartProducts) {
        //   const rest = await productRepo.decreaseStock(
        //     product.product_id,
        //     product.quantity
        //   );
        //   if (!rest) {
        //     throw new juanesBadRequestError(
        //       `No hay stock del producto de ID: ${product.product_id}`
        //     );
        //   }
        // }
        const totalItems = cartProducts.reduce((sum, cp) => sum + cp.quantity, 0);
        const totalPrice = cartProducts.reduce((sum, p) => sum + p.price * p.quantity, 0);
        // creamos la venta
        const sale = {
            sale_id: 0,
            user_id,
            total: totalPrice,
            quantity: totalItems,
        };
        const finalResult = await saleRepo.createSaleTransaction(sale, cartProducts);
        fastify.log.fatal(finalResult.success);
        if (!finalResult.success) {
            throw new juanesBadRequestError("Algo salio mal al procesar la compra. Intentalo mas tarde.");
        }
        // obtenemos los datos del usuario para el email
        const user = await userRepo.getById(user_id);
        if (!user) {
            throw new juanesNotFoundError("Usuario no encontrado.");
        }
        // mandamo el mail de confirmacion de compra
        const currentDate = new Date().toLocaleDateString("es-AR");
        // preparamos los productos para el mail
        const productsForEmail = cartProducts.map((product) => ({
            name: product.name,
            description: product.description || "",
            category: product.category,
            price: product.price,
            quantity: product.quantity,
        }));
        const htmlDoc = getPurchaseHtml(user.name, sale.sale_id, currentDate, sale.quantity, sale.total, productsForEmail);
        sendEmail(fastify, "Confirmación de compra - ¡Gracias por tu pedido!", user.email, htmlDoc);
        // vacio el carrito despues de crear la venta
        await cartProductRepo.emptyCart(currentCart.cart_id);
        // websocket
        cartCounter++;
        fastify.websocketServer.clients.forEach((client) => {
            client.send(`compras carrito ${cartCounter}`);
        });
        return reply.status(201).send({
            message: "Compra finalizada exitosamente.",
            sale_id: sale.sale_id,
            total: sale.total,
            quantity: sale.quantity,
        });
    });
};
export default cartsRoutes;
//# sourceMappingURL=index.js.map