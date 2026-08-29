import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import { pedidos } from "#/server/schema"
import { eq } from "drizzle-orm"
import { verifyTrackingToken, createTrackingToken, getTrackingUrl, buildTrackingEmailHtml } from "#/lib/shipping-jwt"
import { sendEmail } from "#/lib/email"
import { trackingTokenSchema } from "#/schemas/pedido.schema"

export const getTrackingPedido = createServerFn({ method: "GET" })
	.validator((data) => trackingTokenSchema.parse(data))
	.handler(async ({ data }) => {
		const v = await verifyTrackingToken(data.token)
		if (!v.valid) {
			const err: any = new Error(v.expired ? "TOKEN_EXPIRED" : "TOKEN_INVALID")
			err.code = v.expired ? "TOKEN_EXPIRED" : "TOKEN_INVALID"
			err.payload = v.payload
			throw err
		}
		const [row] = await db.select().from(pedidos).where(eq(pedidos.id, v.payload.pid)).limit(1)
		if (!row) {
			const err: any = new Error("TOKEN_INVALID")
			err.code = "TOKEN_INVALID"
			throw err
		}
		if (v.payload.contacto.trim().toLowerCase() !== row.contacto.trim().toLowerCase()) {
			const err: any = new Error("TOKEN_INVALID")
			err.code = "TOKEN_INVALID"
			throw err
		}
		// fetch productos for display (snapshot de la selección)
		const { pedidoProductos, productos, proveedoresEnvios } = await import("#/server/schema")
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
			.where(eq(pedidoProductos.pedidoId, row.id))

		const [prov] = await db
			.select({ nombre: proveedoresEnvios.nombre })
			.from(proveedoresEnvios)
			.where(eq(proveedoresEnvios.id, row.proveedorId))
			.limit(1)

		return {
			...row,
			proveedorNombre: prov?.nombre ?? "—",
			productos: prods,
			tokenPayload: v.payload,
		}
	})

export const resendTrackingEmail = createServerFn({ method: "POST" })
	.validator((data) => trackingTokenSchema.parse(data))
	.handler(async ({ data }) => {
		const v = await verifyTrackingToken(data.token.trim(), { ignoreExpiration: true })
		if (!v.valid && !v.payload) {
			throw new Error("Token inválido — no se puede reenviar")
		}
		// if valid but not expired, allow resend anyway (idempotent)
		const pid = v.payload?.pid
		if (!pid) throw new Error("Token inválido")

		const [pedido] = await db.select().from(pedidos).where(eq(pedidos.id, pid)).limit(1)
		if (!pedido) throw new Error("Pedido no encontrado")

		const newToken = await createTrackingToken(pedido.id, pedido.contacto)
		const url = getTrackingUrl(pedido.id, newToken)
		const html = buildTrackingEmailHtml(pedido.id, url, pedido.primerNombre)

		await sendEmail(pedido.contacto, "Tu enlace de seguimiento The Keyboard Vault — nuevo acceso", html, `Seguí tu pedido aquí: ${url}`)

		return { ok: true, url }
	})
