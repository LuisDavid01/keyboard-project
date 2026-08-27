import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import { productos, categorias, imgProductos } from "#/server/schema"
import { eq, like, asc, and, inArray, count } from "drizzle-orm"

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
				destacado: productos.destacado,
				categoria: productos.categoria,
				precio: productos.precio,
				tipoProducto: productos.tipoProducto,
				createdAt: productos.createdAt,
				updatedAt: productos.updatedAt,
				categoriaNombre: categorias.nombre,
			})
			.from(productos)
			.innerJoin(categorias, eq(productos.categoria, categorias.id))
			.where(conditions.length ? and(...conditions) : undefined)
			.orderBy(asc(productos.nombre))
	})

export const getProductosDestacados = createServerFn({ method: "GET" })
	.handler(async () => {
		const rows = await db
			.select({
				id: productos.id,
				nombre: productos.nombre,
				descripcion: productos.descripcion,
				precio: productos.precio,
				categoriaNombre: categorias.nombre,
			})
			.from(productos)
			.innerJoin(categorias, eq(productos.categoria, categorias.id))
			.where(eq(productos.destacado, true))
			.orderBy(asc(productos.nombre))

		const productosConImagen = await Promise.all(
			rows.map(async (prod) => {
				const imgs = await db
					.select({ imagen: imgProductos.imagen })
					.from(imgProductos)
					.where(eq(imgProductos.productoId, prod.id))
					.limit(1)
				return { ...prod, imagen: imgs[0]?.imagen ?? null }
			}),
		)

		return productosConImagen
	})

export const getProductoById = createServerFn({ method: "GET" })
	.validator((data: { id: number }) => data)
	.handler(async ({ data }) => {
		const [row] = await db
			.select({
				id: productos.id,
				nombre: productos.nombre,
				descripcion: productos.descripcion,
				destacado: productos.destacado,
				categoria: productos.categoria,
				precio: productos.precio,
				tipoProducto: productos.tipoProducto,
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

		const imagenes = await db
			.select({ id: imgProductos.id, imagen: imgProductos.imagen })
			.from(imgProductos)
			.where(eq(imgProductos.productoId, data.id))
			.orderBy(asc(imgProductos.id))

		return { ...row, imagenes }
	})

export const createProducto = createServerFn({ method: "POST" })
	.validator(
		(data: {
			nombre: string
			descripcion: string
			destacado: boolean
			categoria: number
			precio: string
			tipoProducto: number
			imagenes: string[]
		}) => data,
	)
	.handler(async ({ data }) => {
		const { imagenes, ...producto } = data
		const [row] = await db.insert(productos).values(producto).returning()

		const linksValidos = imagenes.filter((img) => img.trim() !== "")
		if (linksValidos.length > 0) {
			await db.insert(imgProductos).values(
				linksValidos.map((imagen) => ({
					productoId: row.id,
					imagen,
				})),
			)
		}

		return row
	})

export const updateProducto = createServerFn({ method: "POST" })
	.validator(
		(data: {
			id: number
			nombre?: string
			descripcion?: string
			destacado?: boolean
			categoria?: number
			precio?: string
			tipoProducto?: number
			imagenes?: { id?: number; imagen: string }[]
		}) => data,
	)
	.handler(async ({ data }) => {
		const { id, imagenes, ...fields } = data
		const [row] = await db
			.update(productos)
			.set(fields)
			.where(eq(productos.id, id))
			.returning()
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- row is undefined when no rows match
		if (!row) {
			throw new Error("Producto no encontrado")
		}

		if (imagenes !== undefined) {
			const linksValidos = imagenes.filter((img) => img.imagen.trim() !== "")

			const existentes = await db
				.select({ id: imgProductos.id })
				.from(imgProductos)
				.where(eq(imgProductos.productoId, id))
			const idsExistentes = existentes.map((e) => e.id)

			const idsAMantener = linksValidos
				.filter((img) => img.id !== undefined)
				.map((img) => img.id as number)

			const idsAEliminar = idsExistentes.filter(
				(eid) => !idsAMantener.includes(eid),
			)
			if (idsAEliminar.length > 0) {
				await db
					.delete(imgProductos)
					.where(inArray(imgProductos.id, idsAEliminar))
			}

			const aActualizar = linksValidos.filter((img) => img.id !== undefined)
			for (const img of aActualizar) {
				await db
					.update(imgProductos)
					.set({ imagen: img.imagen })
					.where(eq(imgProductos.id, img.id as number))
			}

			const aCrear = linksValidos.filter((img) => img.id === undefined)
			if (aCrear.length > 0) {
				await db.insert(imgProductos).values(
					aCrear.map((img) => ({
						productoId: id,
						imagen: img.imagen,
					})),
				)
			}
		}

		return row
	})

export const deleteProducto = createServerFn({ method: "POST" })
	.validator((data: { id: number }) => data)
	.handler(async ({ data }) => {
		await db.delete(productos).where(eq(productos.id, data.id))
		return { success: true }
	})

export const getProductosPaginados = createServerFn({ method: "GET" })
	.validator(
		(data: {
			search?: string
			categoriaIds?: number[]
			page?: number
			pageSize?: number
		}) => data,
	)
	.handler(async ({ data }) => {
		const page = data.page ?? 1
		const pageSize = data.pageSize
		const offset = pageSize ? (page - 1) * pageSize : undefined

		const conditions = []
		if (data.search) {
			conditions.push(like(productos.nombre, `%${data.search}%`))
		}
		if (data.categoriaIds && data.categoriaIds.length > 0) {
			conditions.push(inArray(productos.categoria, data.categoriaIds))
		}
		const where = conditions.length ? and(...conditions) : undefined

		const [{ total }] = await db
			.select({ total: count() })
			.from(productos)
			.where(where)

		const query = db
			.select({
				id: productos.id,
				nombre: productos.nombre,
				descripcion: productos.descripcion,
				destacado: productos.destacado,
				categoria: productos.categoria,
				precio: productos.precio,
				tipoProducto: productos.tipoProducto,
				createdAt: productos.createdAt,
				updatedAt: productos.updatedAt,
				categoriaNombre: categorias.nombre,
			})
			.from(productos)
			.innerJoin(categorias, eq(productos.categoria, categorias.id))
			.where(where)
			.orderBy(asc(productos.nombre))

		const rows = pageSize
			? await query.limit(pageSize).offset(offset ?? 0)
			: await query

		const items = await Promise.all(
			rows.map(async (prod) => {
				const imgs = await db
					.select({ imagen: imgProductos.imagen })
					.from(imgProductos)
					.where(eq(imgProductos.productoId, prod.id))
					.limit(1)
				return { ...prod, imagen: imgs[0]?.imagen ?? null }
			}),
		)

		return { items, total: Number(total) }
	})
