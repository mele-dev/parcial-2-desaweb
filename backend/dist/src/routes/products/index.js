import { ProductSchema } from "../../schemas/product.schema.js";
import { Type } from "@sinclair/typebox";
import { ProductRepository } from "../../repositories/product.repository.js";
import { juanesBadRequestError, juanesNotFoundError, } from "../../../utils/index.js";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
const productsRoutes = async (fastify, _opts) => {
    fastify.post("/", {
        schema: {
            body: Type.Omit(ProductSchema, ["product_id", "product_date"]),
            response: {
                201: Type.Object({
                    product: Type.Omit(ProductSchema, ["product_date"]),
                    message: Type.String(),
                }),
                400: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Crear producto.",
            description: "Crear un nuevo producto con sus respectivos atributos.",
            tags: ["Products"],
        },
        onRequest: [fastify.authenticate], // admin must be authenticated while adding a product
    }, async (request, reply) => {
        const body = request.body;
        const repo = new ProductRepository();
        try {
            const created = await repo.create(body);
            return reply
                .status(201)
                .send({ product: created, message: "Producto creado exitosamente." });
        }
        catch (err) {
            throw new juanesBadRequestError(err.message);
        }
    });
    fastify.put("/:product_id", {
        schema: {
            body: Type.Omit(ProductSchema, ["product_id"]),
            params: Type.Object({
                product_id: Type.Integer(),
            }),
            response: {
                201: Type.Object({
                    product: ProductSchema,
                    message: Type.String(),
                }),
                400: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Modificar un producto.",
            description: "Modificar un producto accediendo a él por su id.",
            tags: ["Products"],
        },
        onRequest: [fastify.authenticate],
    }, async (request, reply) => {
        const paramObj = request.params;
        const bodyNoId = request.body;
        if (paramObj.product_id === undefined) {
            throw new juanesBadRequestError("Parámetro product_id faltante.");
        }
        const body = {
            ...bodyNoId,
            product_id: paramObj.product_id,
        };
        const repo = new ProductRepository();
        try {
            const updated = await repo.update(body);
            if (!updated)
                throw new juanesNotFoundError("Producto no encontrado.");
            return reply
                .status(201)
                .send({ product: updated, message: "Producto actualizado." });
        }
        catch (err) {
            throw new juanesBadRequestError(err.message);
        }
    });
    fastify.delete("/:product_id", {
        schema: {
            params: Type.Object({
                product_id: Type.Integer(),
            }),
            response: {
                204: Type.Object({
                    message: Type.String(),
                }),
                404: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Borrar un producto.",
            description: "Borrar un producto permanentemente.",
            tags: ["Products"],
        },
        onRequest: [fastify.authenticate],
    }, async (request, reply) => {
        const paramObj = request.params;
        const repo = new ProductRepository();
        if (paramObj.product_id === undefined) {
            throw new juanesBadRequestError("Parámetro product_id faltante.");
        }
        const erased = await repo.erase(paramObj.product_id);
        if (!erased)
            throw new juanesNotFoundError("Producto no encontrado.");
        return reply.status(204).send({ message: "Producto eliminado." });
    });
    fastify.get("/", {
        schema: {
            response: {
                200: Type.Array(ProductSchema),
            },
            summary: "Listar todos los productos.", // para admin
            description: "Listado completo de productos.",
            tags: ["Products"],
        },
        onRequest: [fastify.authenticateAdmin],
    }, async (_request, reply) => {
        const productRepo = new ProductRepository();
        const products = await productRepo.getAll();
        if (products.length === 0) {
            reply.status(204).send();
        }
        return reply.status(200).send(products);
    });
    fastify.get("/hotProducts", {
        schema: {
            response: {
                200: Type.Array(ProductSchema),
            },
            summary: "Listar los productos que son novedad.",
            description: "Listado de productos que son novedad.",
            tags: ["Products"],
        },
    }, async (_request, reply) => {
        const productRepo = new ProductRepository();
        const products = await productRepo.getHotProducts();
        if (products.length === 0) {
            reply.status(204).send();
        }
        return reply.status(200).send(products);
    });
    fastify.get("/:product_id", {
        schema: {
            params: Type.Object({
                product_id: Type.Integer(),
            }),
            response: {
                200: ProductSchema,
                404: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Obtener detalles de un producto.",
            description: "Devuelve los detalles de un producto por su ID, incluyendo nombre, precio, descripción, foto y stock.",
            tags: ["Products"],
        },
    }, async (request, reply) => {
        const { product_id } = request.params;
        const productRepo = new ProductRepository();
        const product = await productRepo.getById(product_id);
        if (!product) {
            throw new juanesNotFoundError("Producto no encontrado.");
        }
        return reply.status(200).send(product);
    });
    fastify.get("/availables", {
        schema: {
            querystring: Type.Object({
                q: Type.Optional(Type.String({ description: "Búsqueda por nombre" })),
                category: Type.Optional(Type.String({ description: "Filtro por categoría" })),
                minPrice: Type.Optional(Type.Number({ description: "Precio mínimo" })),
                maxPrice: Type.Optional(Type.Number({ description: "Precio máximo" })),
            }),
            response: {
                200: Type.Array(ProductSchema),
                400: Type.Object({
                    message: Type.String(),
                }),
            },
            summary: "Listar productos disponibles.",
            description: "Listado de productos disponibles (enabled = true), con opciones de búsqueda por nombre o categoría y filtro por precio.",
            tags: ["Products"],
        },
    }, async (request, reply) => {
        const { q, category, minPrice, maxPrice } = request.query;
        const repo = new ProductRepository();
        const filters = {};
        if (q !== undefined)
            filters.q = q;
        if (category !== undefined)
            filters.category = category;
        if (minPrice !== undefined)
            filters.minPrice = minPrice;
        if (maxPrice !== undefined)
            filters.maxPrice = maxPrice;
        const filtered = await repo.findAvailables(filters);
        return reply.status(200).send(filtered);
    });
    fastify.put("/:name/picture", {
        schema: {
            params: Type.Object({
                name: Type.String(),
            }),
            summary: "Subir foto de un producto.",
            description: "Ruta para subir/modificar la foto que tiene asociada un producto.",
            tags: ["Products"],
        },
        handler: async function (req, reply) {
            try {
                const picture = await req.file();
                fastify.log.fatal(picture?.filename);
                if (!picture) {
                    throw new juanesBadRequestError("No se pudo acceder al archivo.");
                }
                const buffer = await picture.toBuffer();
                const cwd = process.cwd();
                const savePath = path.join(cwd, "uploads", picture.filename);
                fastify.log.fatal(savePath);
                await writeFile(savePath, buffer);
                reply.status(200).send();
            }
            catch (e) {
                throw new juanesBadRequestError(e.message);
            }
        },
    });
    fastify.get("/:name/picture", {
        schema: {
            params: Type.Object({
                name: Type.String(),
            }),
            summary: "Obtener foto de un producto.",
            description: "Ruta para obtener la foto que tiene asociada un producto.",
            tags: ["Products"],
        },
        handler: async function (request, reply) {
            const { name } = request.params;
            reply.type("image/jpg");
            const cwd = process.cwd();
            const savedPath = path.join(cwd, "uploads", name + ".jpg");
            const buffer = await readFile(savedPath);
            if (!buffer) {
                throw new juanesNotFoundError(`No se encontró foto para el producto ${name}.`);
            }
            return reply.status(200).send(buffer);
        },
    });
};
export default productsRoutes;
//# sourceMappingURL=index.js.map