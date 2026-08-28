import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import { pedidos, pedidoProductos, productos, proveedoresEnvios } from "#/server/schema"
import { eq, asc, inArray, like, and } from "drizzle-orm"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
function normalizeEmail(email: string) {
	return email.trim().toLowerCase()
}
function assertEmail(email: string) {
	if (!EMAIL_RE.test(email.trim())) throw new Error("Email inválido")
}

export const getPedidos = createServerFn({ method: "GET" })
	.validator((data: { search?: string; estado?: number } = {}) => data)
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()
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
				primerNombre: pedidos.primerNombre,
				apellidos: pedidos.apellidos,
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
	.validator((data: { id: string; token?: string }) => data)
	.handler(async ({ data }) => {
		const { tryAdminSession } = await import("#/lib/auth-helpers.server")
		const admin = await tryAdminSession()
		const isAdmin = !!admin
		let tokenPayload: { pid: string; contacto: string } | null = null
		if (!isAdmin) {
			if (!data.token?.trim()) throw new Error("Unauthorized")
			const { verifyTrackingToken } = await import("#/lib/shipping-jwt")
			const v = await verifyTrackingToken(data.token.trim())
			if (!v.valid || v.payload.pid !== data.id) throw new Error("Unauthorized")
			if (!v.payload.contacto || !EMAIL_RE.test(v.payload.contacto)) throw new Error("Unauthorized")
			tokenPayload = v.payload
		}

		const [row] = await db
			.select({
				id: pedidos.id,
				estado: pedidos.estado,
				activo: pedidos.activo,
				contacto: pedidos.contacto,
				primerNombre: pedidos.primerNombre,
				apellidos: pedidos.apellidos,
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

		if (!isAdmin) {
			if (!tokenPayload || normalizeEmail(tokenPayload.contacto) !== normalizeEmail(row.contacto)) {
				throw new Error("Unauthorized")
			}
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
			primerNombre: string
			apellidos: string
			contacto: string
			direccion: string
			telefono: string
			provincia: string
			canton: string
			proveedorId: number
			productos: { productoId: number; cantidad: number }[]
			turnstileToken: string
		}) => data,
	)
	.handler(async ({ data }) => {
		// Validación Turnstile primero — antes de cualquier otra validación o DB
		if (!data.turnstileToken?.trim()) throw new Error("Verificación anti-bot requerida")
		const { verifyTurnstile } = await import("#/lib/turnstile")
		const ok = await verifyTurnstile(data.turnstileToken.trim())
		if (!ok) throw new Error("Verificación Turnstile fallida — intentá nuevamente")

		if (!data.primerNombre?.trim()) throw new Error("Primer nombre es requerido")
		if (!data.apellidos?.trim()) throw new Error("Apellidos son requeridos")
		if (!data.contacto?.trim()) throw new Error("Email es requerido")
		assertEmail(data.contacto)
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
				precioPorPeso: proveedoresEnvios.precioPorPeso,
				precioFijo: proveedoresEnvios.precioFijo,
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

		// Calcular subtotal, costo envío y total (IVA 13% sobre subtotal + envío)
		// pesoEstimado nunca es 0 (garantizado por DB), por lo que pesoTotal siempre >0 para cálculo externo
		const precioMap = new Map(productosDB.map((p) => [p.id, Number(p.precio)]))
		// Necesitamos pesoEstimado para cálculo de envío externo
		const productosConPeso = await db
			.select({ id: productos.id, pesoEstimado: productos.pesoEstimado })
			.from(productos)
			.where(inArray(productos.id, productoIds))
		const pesoMap = new Map(productosConPeso.map((p) => [p.id, Number(p.pesoEstimado)]))
		let subtotalNum = 0
		let pesoTotal = 0
		for (const item of data.productos) {
			const precio = precioMap.get(item.productoId) ?? 0
			subtotalNum += precio * item.cantidad
			pesoTotal += (pesoMap.get(item.productoId) ?? 0) * item.cantidad
		}
		subtotalNum = Math.round(subtotalNum * 100) / 100
		let costoEnvioNum = 0
		if (proveedor.enviaLocal) {
			costoEnvioNum = Number(proveedor.precioFijo)
		} else {
			costoEnvioNum = pesoTotal * Number(proveedor.precioPorPeso)
		}
		costoEnvioNum = Math.round(costoEnvioNum * 100) / 100
		const baseNum = subtotalNum + costoEnvioNum
		const ivaNum = Math.round(baseNum * 0.13 * 100) / 100
		const totalNum = Math.round(baseNum * 1.13 * 100) / 100

		const pedidoId = crypto.randomUUID()

		// Inserción con compensación: si falla el segundo insert, borramos el pedido (pseudo-transacción para neon-http)
		try {
			await db.insert(pedidos).values({
				id: pedidoId,
				primerNombre: data.primerNombre.trim(),
				apellidos: data.apellidos.trim(),
				contacto: normalizeEmail(data.contacto),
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

		return {
			id: pedidoId,
			subtotal: String(subtotalNum.toFixed(2)),
			costoEnvio: String(costoEnvioNum.toFixed(2)),
			iva: String(ivaNum.toFixed(2)),
			total: String(totalNum.toFixed(2)),
		}
	})

export const updatePedido = createServerFn({ method: "POST" })
	.validator(
		(data: {
			id: string
			primerNombre?: string
			apellidos?: string
			contacto?: string
			direccion?: string
			telefono?: string
			provincia?: string
			canton?: string
			estado?: number
		}) => data,
	)
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		await requireAdminSession()
		const { id, ...fields } = data

		// Solo permitir campos editables
		const allowed: Record<string, unknown> = {}
		if (fields.primerNombre !== undefined) {
			if (!fields.primerNombre.trim()) throw new Error("Primer nombre es requerido")
			allowed.primerNombre = fields.primerNombre.trim()
		}
		if (fields.apellidos !== undefined) {
			if (!fields.apellidos.trim()) throw new Error("Apellidos son requeridos")
			allowed.apellidos = fields.apellidos.trim()
		}
		if (fields.contacto !== undefined) {
			if (!fields.contacto.trim()) throw new Error("Email es requerido")
			assertEmail(fields.contacto)
			allowed.contacto = normalizeEmail(fields.contacto)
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

		// Necesitamos el estado previo para stock y email
		let prevEstado: number | null = null
		const isTransitionToEnProceso = fields.estado === 2
		if (isTransitionToEnProceso) {
			const [current] = await db.select({ estado: pedidos.estado }).from(pedidos).where(eq(pedidos.id, id)).limit(1)
			if (!current) throw new Error("Pedido no encontrado")
			prevEstado = current.estado
			// Solo descontar si viene de Sin confirmar (1) para evitar doble descuento
			const shouldDeduct = current.estado === 1
			if (shouldDeduct) {
				const items = await db.select({ productoId: pedidoProductos.productoId, cantidad: pedidoProductos.cantidad }).from(pedidoProductos).where(eq(pedidoProductos.pedidoId, id))
				if (items.length > 0) {
					const ids = items.map((i) => i.productoId)
					const prods = await db.select({ id: productos.id, cantidad: productos.cantidad, tipoProducto: productos.tipoProducto }).from(productos).where(inArray(productos.id, ids))
					const prodMap = new Map(prods.map((p) => [p.id, p]))
					for (const item of items) {
						const prod = prodMap.get(item.productoId)
						if (!prod) throw new Error(`Producto ${item.productoId} no existe`)
						if (prod.tipoProducto === 2) {
							if (prod.cantidad == null) throw new Error(`Producto ${prod.id} sin stock definido`)
							if (item.cantidad > prod.cantidad) throw new Error(`Stock insuficiente para producto ${prod.id}. Quedan ${prod.cantidad} unidades`)
						}
					}
					// Descontar stock solo para tipo 2
					for (const item of items) {
						const prod = prodMap.get(item.productoId)
						if (prod?.tipoProducto === 2 && prod.cantidad != null) {
							const nuevo = prod.cantidad - item.cantidad
							await db.update(productos).set({ cantidad: nuevo }).where(eq(productos.id, item.productoId))
						}
					}
				}
			}
		} else if (fields.estado !== undefined) {
			// para detectar transición aunque no sea a 2 (no se enviará email, solo guardamos prev)
			const [current] = await db.select({ estado: pedidos.estado }).from(pedidos).where(eq(pedidos.id, id)).limit(1)
			if (current) prevEstado = current.estado
		}

		const [row] = await db
			.update(pedidos)
			.set(allowed)
			.where(eq(pedidos.id, id))
			.returning()

		if (!row) {
			throw new Error("Pedido no encontrado")
		}

		// Enviar email solo cuando hay transición a En proceso (2) desde otro estado — no en otros cambios
		if (isTransitionToEnProceso && prevEstado !== null && prevEstado !== 2) {
			try {
				const { createTrackingToken, getTrackingUrl, buildTrackingEmailHtml } = await import("#/lib/shipping-jwt")
				const { sendEmail } = await import("#/lib/email")
				const token = await createTrackingToken(row.id, row.contacto)
				const url = getTrackingUrl(row.id, token)
				const html = buildTrackingEmailHtml(row.id, url, row.primerNombre)
				// fire-and-forget sin romper el retorno si falla SMTP
				await sendEmail(row.contacto, "Tu pedido está en proceso — The Keyboard Vault", html, `Seguí tu pedido aquí: ${url}`)
			} catch (e) {
				console.log("[updatePedido] email tracking falló:", e)
			}
		}

		return row
	})
