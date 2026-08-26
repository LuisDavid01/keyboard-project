import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import { productos, categorias } from "#/server/schema"
import { eq, like, asc, and } from "drizzle-orm"

export const getProductos = createServerFn({ method: "GET" })
	.validator((data: { search?: string; categoria?: number }) => data)
	.handler(async ({ data }) => {
		const conditions = []
		if (data.search) {
			conditions.push(like(productos.nombre, `%${data.search}%`))
		}
		if (data.categoria) {
			conditions.push(eq(productos.categoria, data.categoria))
		}

		return db
			.select({
				id: productos.id,
				nombre: productos.nombre,
				descripcion: productos.descripcion,
				categoria: productos.categoria,
				precio: productos.precio,
				createdAt: productos.createdAt,
				updatedAt: productos.updatedAt,
				categoriaNombre: categorias.nombre,
			})
			.from(productos)
			.innerJoin(categorias, eq(productos.categoria, categorias.id))
			.where(conditions.length ? and(...conditions) : undefined)
			.orderBy(asc(productos.nombre))
	})

export const getProductoById = createServerFn({ method: "GET" })
	.validator((data: { id: number }) => data)
	.handler(async ({ data }) => {
		const [row] = await db
			.select({
				id: productos.id,
				nombre: productos.nombre,
				descripcion: productos.descripcion,
				categoria: productos.categoria,
				precio: productos.precio,
				createdAt: productos.createdAt,
				updatedAt: productos.updatedAt,
				categoriaNombre: categorias.nombre,
			})
			.from(productos)
			.innerJoin(categorias, eq(productos.categoria, categorias.id))
			.where(eq(productos.id, data.id))
			.limit(1)
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- row is undefined when no rows match
		if (!row) {
			throw new Error("Producto no encontrado")
		}
		return row
	})

export const createProducto = createServerFn({ method: "POST" })
	.validator(
		(data: {
			nombre: string
			descripcion: string
			categoria: number
			precio: string
		}) => data,
	)
	.handler(async ({ data }) => {
		const [row] = await db.insert(productos).values(data).returning()
		return row
	})

export const updateProducto = createServerFn({ method: "POST" })
	.validator(
		(data: {
			id: number
			nombre?: string
			descripcion?: string
			categoria?: number
			precio?: string
		}) => data,
	)
	.handler(async ({ data }) => {
		const { id, ...fields } = data
		const [row] = await db
			.update(productos)
			.set(fields)
			.where(eq(productos.id, id))
			.returning()
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- row is undefined when no rows match
		if (!row) {
			throw new Error("Producto no encontrado")
		}
		return row
	})

export const deleteProducto = createServerFn({ method: "POST" })
	.validator((data: { id: number }) => data)
	.handler(async ({ data }) => {
		await db.delete(productos).where(eq(productos.id, data.id))
		return { success: true }
	})
