import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import { pedidos, pedidoProductos, productos, proveedoresEnvios } from "#/server/schema"
import { eq, asc, inArray, like, and } from "drizzle-orm"

export const getPedidos = createServerFn({ method: "GET" })
	.validator((data: { search?: string; estado?: number } = {}) => data)
	.handler(async ({ data }) => {
		const conditions = []
		if (data.search) {
			conditions.push(like(pedidos.contacto, `%${data.search}%`))
		}
		if (data.estado !== undefined) {
			conditions.push(eq(pedidos.estado, data.estado))
		}
		const where = conditions.length ? and(...conditions) : undefined

		return db
			.select({
				id: pedidos.id,
				estado: pedidos.estado,
				activo: pedidos.activo,
				contacto: pedidos.contacto,
				direccion: pedidos.direccion,
				telefono: pedidos.telefono,
				provincia: pedidos.provincia,
				canton: pedidos.canton,
				methodo: pedidos.methodo,
				subtotal: pedidos.subtotal,
				total: pedidos.total,
				proveedorId: pedidos.proveedorId,
				proveedorNombre: proveedoresEnvios.nombre,
				createdAt: pedidos.createdAt,
				updatedAt: pedidos.updatedAt,
			})
			.from(pedidos)
			.innerJoin(proveedoresEnvios, eq(pedidos.proveedorId, proveedoresEnvios.id))
			.where(where)
			.orderBy(asc(pedidos.createdAt))
	})

export const getPedidoById = createServerFn({ method: "GET" })
	.validator((data: { id: string }) => data)
	.handler(async ({ data }) => {
		const [row] = await db
			.select({
				id: pedidos.id,
				estado: pedidos.estado,
				activo: pedidos.activo,
				contacto: pedidos.contacto,
				direccion: pedidos.direccion,
				telefono: pedidos.telefono,
				provincia: pedidos.provincia,
				canton: pedidos.canton,
				methodo: pedidos.methodo,
				subtotal: pedidos.subtotal,
				total: pedidos.total,
				proveedorId: pedidos.proveedorId,
				proveedorNombre: proveedoresEnvios.nombre,
				createdAt: pedidos.createdAt,
				updatedAt: pedidos.updatedAt,
			})
			.from(pedidos)
			.innerJoin(proveedoresEnvios, eq(pedidos.proveedorId, proveedoresEnvios.id))
			.where(eq(pedidos.id, data.id))
			.limit(1)

		if (!row) {
			throw new Error("Pedido no encontrado")
		}

		const prods = await db
			.select({
				id: pedidoProductos.id,
				pedidoId: pedidoProductos.pedidoId,
				productoId: pedidoProductos.productoId,
				cantidad: pedidoProductos.cantidad,
				nombre: productos.nombre,
				precio: productos.precio,
				descripcion: productos.descripcion,
			})
			.from(pedidoProductos)
			.innerJoin(productos, eq(pedidoProductos.productoId, productos.id))
			.where(eq(pedidoProductos.pedidoId, data.id))

		return { ...row, productos: prods }
	})

export const createPedido = createServerFn({ method: "POST" })
	.validator(
		(data: {
			contacto: string
			direccion: string
			telefono: string
			provincia: string
			canton: string
			proveedorId: number
			productos: { productoId: number; cantidad: number }[]
		}) => data,
	)
	.handler(async ({ data }) => {
		if (!data.contacto?.trim()) throw new Error("Contacto es requerido")
		if (!data.direccion?.trim()) throw new Error("Dirección es requerida")
		if (!data.telefono?.trim()) throw new Error("Teléfono es requerido")
		if (!data.provincia?.trim()) throw new Error("Provincia es requerida")
		if (!data.canton?.trim()) throw new Error("Cantón es requerido")
		if (!data.proveedorId) throw new Error("Proveedor es requerido")
		if (!data.productos || data.productos.length === 0)
			throw new Error("Debe agregar al menos un producto")

		for (const p of data.productos) {
			if (!p.productoId || p.cantidad <= 0)
				throw new Error("Cantidad inválida para un producto")
		}

		const productoIds = data.productos.map((p) => p.productoId)

		// Validaciones previas (sin transacción: neon-http no soporta transacciones interactivas en Workers)
		const productosDB = await db
			.select({
				id: productos.id,
				precio: productos.precio,
				cantidad: productos.cantidad,
				tipoProducto: productos.tipoProducto,
			})
			.from(productos)
			.where(inArray(productos.id, productoIds))

		if (productosDB.length !== productoIds.length) {
			throw new Error("Uno o más productos no existen")
		}

		// Sin stock bloqueante (tipo 4)
		const sinStock = productosDB.find((p) => p.tipoProducto === 4)
		if (sinStock) {
			throw new Error("Uno o más productos están sin stock y no se pueden ordenar")
		}

		// Validar stock solo para Disponible (tipo 2) — Group Buy (1) y Pre-orden (3) no requieren stock
		for (const item of data.productos) {
			const prod = productosDB.find((p) => p.id === item.productoId)
			if (prod?.tipoProducto === 2) {
				if (prod.cantidad == null) {
					throw new Error(`Producto ${prod.id} sin stock definido`)
				}
				if (item.cantidad > prod.cantidad) {
					throw new Error(`Stock insuficiente para producto ${prod.id}. Quedan ${prod.cantidad} unidades`)
				}
			}
		}

		const [proveedor] = await db
			.select({
				id: proveedoresEnvios.id,
				enviaLocal: proveedoresEnvios.enviaLocal,
			})
			.from(proveedoresEnvios)
			.where(eq(proveedoresEnvios.id, data.proveedorId))
			.limit(1)

		if (!proveedor) {
			throw new Error("Proveedor no encontrado")
		}

		const has1or3 = productosDB.some((p) => p.tipoProducto === 1 || p.tipoProducto === 3)
		if (has1or3 && proveedor.enviaLocal) {
			throw new Error("El proveedor seleccionado (envío local) no es válido para productos Group Buy / Pre-orden")
		}
		if (!has1or3 && !proveedor.enviaLocal) {
			throw new Error("Solo proveedores con envío local son válidos para productos disponibles")
		}

		// Calcular subtotal y total (IVA 13%)
		const precioMap = new Map(productosDB.map((p) => [p.id, Number(p.precio)]))
		let subtotalNum = 0
		for (const item of data.productos) {
			const precio = precioMap.get(item.productoId) ?? 0
			subtotalNum += precio * item.cantidad
		}
		subtotalNum = Math.round(subtotalNum * 100) / 100
		const totalNum = Math.round(subtotalNum * 1.13 * 100) / 100

		const pedidoId = crypto.randomUUID()

		// Inserción con compensación: si falla el segundo insert, borramos el pedido (pseudo-transacción para neon-http)
		try {
			await db.insert(pedidos).values({
				id: pedidoId,
				contacto: data.contacto.trim(),
				direccion: data.direccion.trim(),
				telefono: data.telefono.trim(),
				provincia: data.provincia.trim(),
				canton: data.canton.trim(),
				proveedorId: data.proveedorId,
				estado: 1,
				subtotal: String(subtotalNum.toFixed(2)),
				total: String(totalNum.toFixed(2)),
			})

			await db.insert(pedidoProductos).values(
				data.productos.map((item) => ({
					id: crypto.randomUUID(),
					pedidoId,
					productoId: item.productoId,
					cantidad: item.cantidad,
				})),
			)
		} catch (err) {
			// compensar: eliminar pedido huérfano si se creó
			try {
				await db.delete(pedidos).where(eq(pedidos.id, pedidoId))
			} catch {
				// ignorar error de compensación
			}
			throw err
		}

		return { id: pedidoId, subtotal: String(subtotalNum.toFixed(2)), total: String(totalNum.toFixed(2)) }
	})

export const updatePedido = createServerFn({ method: "POST" })
	.validator(
		(data: {
			id: string
			contacto?: string
			direccion?: string
			telefono?: string
			provincia?: string
			canton?: string
			estado?: number
		}) => data,
	)
	.handler(async ({ data }) => {
		const { id, ...fields } = data

		// Solo permitir campos editables
		const allowed: Record<string, unknown> = {}
		if (fields.contacto !== undefined) {
			if (!fields.contacto.trim()) throw new Error("Contacto es requerido")
			allowed.contacto = fields.contacto.trim()
		}
		if (fields.direccion !== undefined) {
			if (!fields.direccion.trim()) throw new Error("Dirección es requerida")
			allowed.direccion = fields.direccion.trim()
		}
		if (fields.telefono !== undefined) {
			if (!fields.telefono.trim()) throw new Error("Teléfono es requerido")
			allowed.telefono = fields.telefono.trim()
		}
		if (fields.provincia !== undefined) {
			if (!fields.provincia.trim()) throw new Error("Provincia es requerida")
			allowed.provincia = fields.provincia.trim()
		}
		if (fields.canton !== undefined) {
			if (!fields.canton.trim()) throw new Error("Cantón es requerido")
			allowed.canton = fields.canton.trim()
		}
		if (fields.estado !== undefined) {
			if (![0, 1, 2, 3, 4].includes(fields.estado)) {
				throw new Error("Estado inválido")
			}
			allowed.estado = fields.estado
		}

		if (Object.keys(allowed).length === 0) {
			throw new Error("No hay campos para actualizar")
		}

		const [row] = await db
			.update(pedidos)
			.set(allowed)
			.where(eq(pedidos.id, id))
			.returning()

		if (!row) {
			throw new Error("Pedido no encontrado")
		}

		return row
	})
