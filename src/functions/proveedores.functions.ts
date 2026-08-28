import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import { proveedoresEnvios } from "#/server/schema"
import { eq, like, asc } from "drizzle-orm"

export const getProveedores = createServerFn({ method: "GET" })
	.validator((data: { search?: string } = {}) => data)
	.handler(async ({ data }) => {
		const conditions = []
		if (data.search) {
			conditions.push(like(proveedoresEnvios.nombre, `%${data.search}%`))
		}
		return db
			.select({
				id: proveedoresEnvios.id,
				nombre: proveedoresEnvios.nombre,
				descripcion: proveedoresEnvios.descripcion,
				precioPorPeso: proveedoresEnvios.precioPorPeso,
				precioFijo: proveedoresEnvios.precioFijo,
				enviaLocal: proveedoresEnvios.enviaLocal,
				createdAt: proveedoresEnvios.createdAt,
				updatedAt: proveedoresEnvios.updatedAt,
			})
			.from(proveedoresEnvios)
			.where(conditions.length ? conditions[0] : undefined)
			.orderBy(asc(proveedoresEnvios.nombre))
	})

export const getProveedorById = createServerFn({ method: "GET" })
	.validator((data: { id: number }) => data)
	.handler(async ({ data }) => {
		const [row] = await db
			.select({
				id: proveedoresEnvios.id,
				nombre: proveedoresEnvios.nombre,
				descripcion: proveedoresEnvios.descripcion,
				precioPorPeso: proveedoresEnvios.precioPorPeso,
				precioFijo: proveedoresEnvios.precioFijo,
				enviaLocal: proveedoresEnvios.enviaLocal,
				createdAt: proveedoresEnvios.createdAt,
				updatedAt: proveedoresEnvios.updatedAt,
			})
			.from(proveedoresEnvios)
			.where(eq(proveedoresEnvios.id, data.id))
			.limit(1)
		if (!row) {
			throw new Error("Proveedor no encontrado")
		}
		return row
	})

export const createProveedor = createServerFn({ method: "POST" })
	.validator(
		(data: {
			nombre: string
			descripcion: string
			precioPorPeso: string
			precioFijo: string
			enviaLocal: boolean
		}) => data,
	)
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()
		const [row] = await db.insert(proveedoresEnvios).values(data).returning()
		return row
	})

export const updateProveedor = createServerFn({ method: "POST" })
	.validator(
		(data: {
			id: number
			nombre?: string
			descripcion?: string
			precioPorPeso?: string
			precioFijo?: string
			enviaLocal?: boolean
		}) => data,
	)
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()
		const { id, ...fields } = data
		const [row] = await db
			.update(proveedoresEnvios)
			.set(fields)
			.where(eq(proveedoresEnvios.id, id))
			.returning()
		if (!row) {
			throw new Error("Proveedor no encontrado")
		}
		return row
	})

export const deleteProveedor = createServerFn({ method: "POST" })
	.validator((data: { id: number }) => data)
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()
		await db.delete(proveedoresEnvios).where(eq(proveedoresEnvios.id, data.id))
		return { success: true }
	})
