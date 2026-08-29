import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import {
	pedidos,
	pedidoProductos,
	productos,
	proveedoresEnvios,
	productoOpcionValores,
} from "#/server/schema"
import type { SeleccionItem } from "#/server/schema"
import { eq, asc, inArray, like, and, sql } from "drizzle-orm"
import { pedidoCreateSchema, pedidoUpdateSchema, getPedidosSchema, getPedidoByIdSchema } from "#/schemas/pedido.schema"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const round2 = (n: number) => Math.round(n * 100) / 100

function normalizeEmail(email: string) {
	return email.trim().toLowerCase()
}
function assertEmail(email: string) {
	if (!EMAIL_RE.test(email.trim())) throw new Error("Email inválido")
}

export const getPedidos = createServerFn({ method: "GET" })
	.validator((data) => getPedidosSchema.parse(data))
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
	.validator((data) => getPedidoByIdSchema.parse(data))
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
				seleccion: pedidoProductos.seleccion,
				opcionesDetalle: pedidoProductos.opcionesDetalle,
				precioUnitario: pedidoProductos.precioUnitario,
				cantidad: pedidoProductos.cantidad,
				nombre: productos.nombre,
				descripcion: productos.descripcion,
			})
			.from(pedidoProductos)
			.innerJoin(productos, eq(pedidoProductos.productoId, productos.id))
			.where(eq(pedidoProductos.pedidoId, data.id))

		return { ...row, productos: prods }
	})

export const createPedido = createServerFn({ method: "POST" })
	.validator((data) => pedidoCreateSchema.parse(data))
	.handler(async ({ data }) => {
		// Validación Turnstile — opcional para panel admin, requerida para checkout (cliente valida antes)
		if (data.turnstileToken) {
			const { verifyTurnstile } = await import("#/lib/turnstile")
			const ok = await verifyTurnstile(data.turnstileToken.trim())
			if (!ok) throw new Error("Verificación Turnstile fallida — intentá nuevamente")
		}

		const productoIds = [...new Set(data.productos.map((p) => p.productoId))]

		// Validaciones previas (sin transacción: neon-http no soporta transacciones interactivas en Workers)
		const productosDB = await db
			.select({
				id: productos.id,
				precio: productos.precio,
				tipoProducto: productos.tipoProducto,
				pesoEstimado: productos.pesoEstimado,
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

		// Cargar opciones/valores de los productos involucrados
		const { cargarOpcionesDeProductos } = await import("#/server/productos.server")
		const opcionesMap = await cargarOpcionesDeProductos(productoIds)

		// Validar selección (build-your-own) y calcular precio unitario por ítem
		const unidades = data.productos.map((item) => {
			const prod = productosDB.find((p) => p.id === item.productoId)!
			const opciones = opcionesMap.get(item.productoId) ?? []

			const valorMap = new Map<number, {
				valor: string
				precioExtra: string
				activo: boolean
				cantidad: number | null
				opcionId: number
				opcionNombre: string
			}>()
			for (const op of opciones) {
				for (const v of op.valores) {
					valorMap.set(v.id, {
						valor: v.valor,
						precioExtra: v.precioExtra,
						activo: v.activo,
						cantidad: v.cantidad,
						opcionId: op.id,
						opcionNombre: op.nombre,
					})
				}
			}

			// pertenencia + activo + un valor por opción
			const porOpcion = new Set<number>()
			for (const valorId of item.seleccion) {
				const info = valorMap.get(valorId)
				if (!info) {
					throw new Error(`Selección inválida para el producto ${prod.id}`)
				}
				if (!info.activo) {
					throw new Error(`"${info.valor}" no está disponible`)
				}
				if (porOpcion.has(info.opcionId)) {
					throw new Error(`Solo se puede elegir un valor por opción en "${info.opcionNombre}"`)
				}
				porOpcion.add(info.opcionId)
			}

			// opciones requeridas cubiertas
			for (const op of opciones) {
				if (op.required && !porOpcion.has(op.id)) {
					throw new Error(`Debe elegir un valor para "${op.nombre}"`)
				}
			}

			// stock por valor (solo cuando cantidad no es null)
			for (const valorId of item.seleccion) {
				const info = valorMap.get(valorId)!
				if (info.cantidad != null && item.cantidad > info.cantidad) {
					throw new Error(`Stock insuficiente de "${info.valor}". Quedan ${info.cantidad} unidades`)
				}
			}

			const snap: SeleccionItem[] = item.seleccion.map((valorId) => {
				const info = valorMap.get(valorId)!
				return {
					opcionId: info.opcionId,
					opcionNombre: info.opcionNombre,
					valorId,
					valor: info.valor,
					precioExtra: info.precioExtra,
				}
			})

			// precio autoritativo: base + extras de la selección
			const precioUnitario = round2(
				Number(prod.precio) + snap.reduce((s, x) => s + Number(x.precioExtra), 0),
			).toFixed(2)

			return {
				item,
				prod,
				snap,
				precioUnitario,
				detalle: snap.map((s) => `${s.opcionNombre}: ${s.valor}`).join(" · "),
			}
		})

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

		const has1or3 = unidades.some((u) => u.prod.tipoProducto === 1 || u.prod.tipoProducto === 3)
		if (has1or3 && proveedor.enviaLocal) {
			throw new Error("El proveedor seleccionado (envío local) no es válido para productos Group Buy / Pre-orden")
		}
		if (!has1or3 && !proveedor.enviaLocal) {
			throw new Error("Solo proveedores con envío local son válidos para productos disponibles")
		}

		// Calcular subtotal, costo envío y total (IVA 13% sobre subtotal + envío)
		let subtotalNum = 0
		let pesoTotal = 0
		for (const u of unidades) {
			subtotalNum += Number(u.precioUnitario) * u.item.cantidad
			pesoTotal += Number(u.prod.pesoEstimado) * u.item.cantidad
		}
		subtotalNum = round2(subtotalNum)
		let costoEnvioNum = 0
		if (proveedor.enviaLocal) {
			costoEnvioNum = Number(proveedor.precioFijo)
		} else {
			costoEnvioNum = pesoTotal * Number(proveedor.precioPorPeso)
		}
		costoEnvioNum = round2(costoEnvioNum)
		const baseNum = subtotalNum + costoEnvioNum
		const ivaNum = round2(baseNum * 0.13)
		const totalNum = round2(baseNum * 1.13)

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
				unidades.map((u) => ({
					id: crypto.randomUUID(),
					pedidoId,
					productoId: u.item.productoId,
					seleccion: u.snap,
					opcionesDetalle: u.detalle,
					precioUnitario: u.precioUnitario,
					cantidad: u.item.cantidad,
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
	.validator((data) => pedidoUpdateSchema.parse(data))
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
				const items = await db.select().from(pedidoProductos).where(eq(pedidoProductos.pedidoId, id))
				if (items.length > 0) {
					// validar stock por valor seleccionado (solo valores con cantidad definida)
					for (const item of items) {
						for (const sel of item.seleccion) {
							const [v] = await db
								.select({ id: productoOpcionValores.id, cantidad: productoOpcionValores.cantidad, valor: productoOpcionValores.valor })
								.from(productoOpcionValores)
								.where(eq(productoOpcionValores.id, sel.valorId))
								.limit(1)
							 
							if (v && v.cantidad != null && item.cantidad > v.cantidad) {
								throw new Error(`Stock insuficiente de "${v.valor}". Quedan ${v.cantidad} unidades`)
							}
						}
					}
					// descontar stock por valor (null = ilimitado, se omite)
					for (const item of items) {
						for (const sel of item.seleccion) {
							await db
								.update(productoOpcionValores)
								.set({ cantidad: sql`${productoOpcionValores.cantidad} - ${item.cantidad}` })
								.where(
									and(
										eq(productoOpcionValores.id, sel.valorId),
										sql`${productoOpcionValores.cantidad} is not null`,
									),
								)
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
