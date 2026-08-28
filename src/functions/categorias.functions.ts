import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import { categorias } from "#/server/schema"
import { eq, like, asc } from "drizzle-orm"

export const getCategorias = createServerFn({ method: "GET" })
	.validator((data: { search?: string }) => data)
	.handler(async ({ data }) => {
		if (data.search) {
			return db
				.select()
				.from(categorias)
				.where(like(categorias.nombre, `%${data.search}%`))
				.orderBy(asc(categorias.nombre))
		}
		return db.select().from(categorias).orderBy(asc(categorias.nombre))
	})

export const getCategoriaById = createServerFn({ method: "GET" })
	.validator((data: { id: number }) => data)
	.handler(async ({ data }) => {
		const [row] = await db
			.select()
			.from(categorias)
			.where(eq(categorias.id, data.id))
			.limit(1)
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- row is undefined when no rows match
		if (!row) {
			throw new Error("Categoría no encontrada")
		}
		return row
	})

export const createCategoria = createServerFn({ method: "POST" })
	.validator((data: { nombre: string }) => data)
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()
		const [row] = await db
			.insert(categorias)
			.values({ nombre: data.nombre })
			.returning()
		return row
	})

export const updateCategoria = createServerFn({ method: "POST" })
	.validator((data: { id: number; nombre: string }) => data)
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()
		const [row] = await db
			.update(categorias)
			.set({ nombre: data.nombre })
			.where(eq(categorias.id, data.id))
			.returning()
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- row is undefined when no rows match
		if (!row) {
			throw new Error("Categoría no encontrada")
		}
		return row
	})

export const deleteCategoria = createServerFn({ method: "POST" })
	.validator((data: { id: number }) => data)
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()
		await db.delete(categorias).where(eq(categorias.id, data.id))
		return { success: true }
	})
