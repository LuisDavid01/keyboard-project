import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import {
	productos,
	categorias,
	imgProductos,
	productoOpciones,
} from "#/server/schema"
import { z } from "zod"
import { productCreateSchema, productUpdateSchema, getProductosPaginadosSchema } from "#/schemas/producto.schema"
import { eq, like, asc, and, inArray, count } from "drizzle-orm"

// ---- queries ----

export const getProductos = createServerFn({ method: "GET" })
	.validator((data) => z.object({ search: z.string().optional(), categoria: z.number().int().optional() }).parse(data))
	.handler(async ({ data }) => {
		const { calcularRango, cargarOpcionesDeProductos } = await import(
			"#/server/productos.server"
		)
		const conditions = []
		if (data.search) {
			conditions.push(like(productos.nombre, `%${data.search}%`))
		}
		if (data.categoria) {
			conditions.push(eq(productos.categoria, data.categoria))
		}

		const rows = await db
			.select({
				id: productos.id,
				nombre: productos.nombre,
				descripcion: productos.descripcion,
				destacado: productos.destacado,
				categoria: productos.categoria,
				precio: productos.precio,
				tipoProducto: productos.tipoProducto,
				pesoEstimado: productos.pesoEstimado,
				createdAt: productos.createdAt,
				updatedAt: productos.updatedAt,
				categoriaNombre: categorias.nombre,
			})
			.from(productos)
			.innerJoin(categorias, eq(productos.categoria, categorias.id))
			.where(conditions.length ? and(...conditions) : undefined)
			.orderBy(asc(productos.nombre))

		const opcionesMap = await cargarOpcionesDeProductos(rows.map((r) => r.id))
		return rows.map((r) => {
			const opciones = opcionesMap.get(r.id) ?? []
			const rango = calcularRango(r.precio, opciones)
			return { ...r, opciones, ...rango }
		})
	})

export const getProductosDestacados = createServerFn({ method: "GET" })
	.handler(async () => {
		const { calcularRango, cargarOpcionesDeProductos } = await import(
			"#/server/productos.server"
		)
		const rows = await db
			.select({
				id: productos.id,
				nombre: productos.nombre,
				descripcion: productos.descripcion,
				precio: productos.precio,
				pesoEstimado: productos.pesoEstimado,
				categoriaNombre: categorias.nombre,
			})
			.from(productos)
			.innerJoin(categorias, eq(productos.categoria, categorias.id))
			.where(eq(productos.destacado, true))
			.orderBy(asc(productos.nombre))

		const opcionesMap = await cargarOpcionesDeProductos(rows.map((r) => r.id))

		const productosConImagen = await Promise.all(
			rows.map(async (prod) => {
				const imgs = await db
					.select({ imagen: imgProductos.imagen })
					.from(imgProductos)
					.where(eq(imgProductos.productoId, prod.id))
					.limit(1)
				const opciones = opcionesMap.get(prod.id) ?? []
				const rango = calcularRango(prod.precio, opciones)
				return { ...prod, imagen: imgs[0]?.imagen ?? null, ...rango }
			}),
		)

		return productosConImagen
	})

export const getProductoById = createServerFn({ method: "GET" })
	.validator((data) => z.object({ id: z.number().int().positive() }).parse(data))
	.handler(async ({ data }) => {
		const { calcularRango, cargarOpcionesDeProductos } = await import(
			"#/server/productos.server"
		)
		const [row] = await db
			.select({
				id: productos.id,
				nombre: productos.nombre,
				descripcion: productos.descripcion,
				destacado: productos.destacado,
				categoria: productos.categoria,
				precio: productos.precio,
				tipoProducto: productos.tipoProducto,
				pesoEstimado: productos.pesoEstimado,
				createdAt: productos.createdAt,
				updatedAt: productos.updatedAt,
				categoriaNombre: categorias.nombre,
			})
			.from(productos)
			.innerJoin(categorias, eq(productos.categoria, categorias.id))
			.where(eq(productos.id, data.id))
			.limit(1)
		 
		if (!row) {
			throw new Error("Producto no encontrado")
		}

		const imagenes = await db
			.select({ id: imgProductos.id, imagen: imgProductos.imagen })
			.from(imgProductos)
			.where(eq(imgProductos.productoId, data.id))
			.orderBy(asc(imgProductos.id))

		const opcionesMap = await cargarOpcionesDeProductos([data.id])
		const opciones = opcionesMap.get(data.id) ?? []
		const rango = calcularRango(row.precio, opciones)

		return { ...row, imagenes, opciones, ...rango }
	})

// ---- mutations ----

export const createProducto = createServerFn({ method: "POST" })
	.validator((data) => productCreateSchema.parse(data))
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()
		const { insertarOpciones, round2 } = await import("#/server/productos.server")
		const { imagenes, opciones, ...rest } = data

		const producto: typeof productos.$inferInsert = {
			...rest,
			precio: round2(Number(rest.precio)).toFixed(2),
		}

		let row: typeof productos.$inferSelect | undefined
		try {
			const inserted = await db.insert(productos).values(producto).returning()
			row = inserted[0]
			if (!row) throw new Error("Failed to create product")

			const linksValidos = imagenes.filter((img) => img.imagen.trim() !== "")
			if (linksValidos.length > 0) {
				await db.insert(imgProductos).values(
					linksValidos.map((item) => ({
						productoId: row!.id,
						imagen: item.imagen,
					})),
				)
			}

			await insertarOpciones(row.id, opciones, rest.tipoProducto)
		} catch (err) {
			// compensar: eliminar producto huérfano si se creó (cascada limpia opciones/valores/imágenes)
			if (row) {
				try {
					await db.delete(productos).where(eq(productos.id, row.id))
				} catch {
					// ignorar error de compensación
				}
			}
			throw err
		}

		return row
	})

export const updateProducto = createServerFn({ method: "POST" })
	.validator((data) => productUpdateSchema.parse(data))
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()
		const { validarOpciones, insertarOpciones, round2 } = await import(
			"#/server/productos.server"
		)
		const { id, imagenes, opciones, ...fields } = data

		const [actual] = await db
			.select({ id: productos.id, tipoProducto: productos.tipoProducto, precio: productos.precio })
			.from(productos)
			.where(eq(productos.id, id))
			.limit(1)
		 
		if (!actual) throw new Error("Producto no encontrado")

		const set: Record<string, unknown> = { ...fields }
		if (fields.precio !== undefined) {
			if (isNaN(Number(fields.precio)) || Number(fields.precio) <= 0) {
				throw new Error("El precio debe ser un número mayor a 0")
			}
			set.precio = round2(Number(fields.precio)).toFixed(2)
		}

		const tipoEfectivo = fields.tipoProducto ?? actual.tipoProducto

		// sincronizar opciones si vienen en el payload (delete + recreate; cascada limpia valores)
		if (opciones !== undefined) {
			validarOpciones(opciones, tipoEfectivo)
		}

		const [row] = await db
			.update(productos)
			.set(set)
			.where(eq(productos.id, id))
			.returning()
		 
		if (!row) throw new Error("Producto no encontrado")

		if (imagenes !== undefined) {
			const linksValidos = imagenes.filter((img) => img.imagen.trim() !== "")

			const existentes = await db
				.select({ id: imgProductos.id, imagen: imgProductos.imagen })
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

				// borrar objetos R2 de las imágenes eliminadas (ignora URLs externas)
				const { deleteR2ImageByUrl } = await import("#/server/r2.server")
				await Promise.all(
					idsAEliminar.map((eid) => {
						const eliminada = existentes.find((e) => e.id === eid)
						return eliminada
							? deleteR2ImageByUrl(eliminada.imagen)
							: Promise.resolve()
					}),
				)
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

		if (opciones !== undefined) {
			await db.delete(productoOpciones).where(eq(productoOpciones.productoId, id))
			await insertarOpciones(id, opciones, tipoEfectivo)
		}

		return row
	})

export const deleteProducto = createServerFn({ method: "POST" })
	.validator((data) => z.object({ id: z.number().int().positive() }).parse(data))
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()

		// borrar objetos R2 de las imágenes del producto antes de la cascada (ignora URLs externas)
		const imagenes = await db
			.select({ imagen: imgProductos.imagen })
			.from(imgProductos)
			.where(eq(imgProductos.productoId, data.id))

		const { deleteR2ImageByUrl } = await import("#/server/r2.server")
		await Promise.all(imagenes.map((img) => deleteR2ImageByUrl(img.imagen)))

		await db.delete(productos).where(eq(productos.id, data.id))
		return { success: true }
	})

export const getProductosPaginados = createServerFn({ method: "GET" })
	.validator((data) => getProductosPaginadosSchema.parse(data))
	.handler(async ({ data }) => {
		const { calcularRango, cargarOpcionesDeProductos } = await import(
			"#/server/productos.server"
		)
		const page = data.page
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

		const _countResult = await db
			.select({ total: count() })
			.from(productos)
			.where(where)
		const total = _countResult[0]?.total ?? 0

		const query = db
			.select({
				id: productos.id,
				nombre: productos.nombre,
				descripcion: productos.descripcion,
				destacado: productos.destacado,
				categoria: productos.categoria,
				precio: productos.precio,
				tipoProducto: productos.tipoProducto,
				pesoEstimado: productos.pesoEstimado,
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

		const opcionesMap = await cargarOpcionesDeProductos(rows.map((r) => r.id))

		const items = await Promise.all(
			rows.map(async (prod) => {
				const imgs = await db
					.select({ imagen: imgProductos.imagen })
					.from(imgProductos)
					.where(eq(imgProductos.productoId, prod.id))
					.limit(1)
				const opciones = opcionesMap.get(prod.id) ?? []
				const rango = calcularRango(prod.precio, opciones)
				return { ...prod, imagen: imgs[0]?.imagen ?? null, opciones, ...rango }
			}),
		)

		return { items, total: Number(total) }
	})
