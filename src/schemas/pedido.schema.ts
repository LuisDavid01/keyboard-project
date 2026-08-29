import { z } from "zod"
import { PROVINCIAS, CANTONES_BY_PROVINCIA } from "#/constants/provincias"
import { phoneSchema, emailSchema } from "./common.schema"

export const pedidoCreateSchema = z.object({
	primerNombre: z.string().trim().min(1, "Primer nombre es requerido"),
	apellidos: z.string().trim().min(1, "Apellidos son requeridos"),
	contacto: emailSchema,
	direccion: z.string().trim().min(1, "Dirección es requerida"),
	telefono: phoneSchema,
	provincia: z.enum(PROVINCIAS),
	canton: z.string().trim().min(1, "Cantón es requerido"),
	proveedorId: z.number().int().positive("Proveedor es requerido"),
	productos: z
		.array(
			z.object({
				productoId: z.number().int().positive(),
				seleccion: z.array(z.number().int().positive()),
				cantidad: z.number().int().min(1, "Cantidad inválida"),
			}),
		)
		.min(1, "Debe agregar al menos un producto"),
	turnstileToken: z.string().trim().min(1, "Verificación anti-bot requerida").optional(),
}).superRefine((data, ctx) => {
	const cantones = CANTONES_BY_PROVINCIA[data.provincia]
	if (!cantones.includes(data.canton)) {
		ctx.addIssue({
			code: "custom",
			path: ["canton"],
			message: `Cantón no pertenece a ${data.provincia}`,
		})
	}
})

export type PedidoCreateInput = z.infer<typeof pedidoCreateSchema>

export const pedidoUpdateSchema = z
	.object({
		id: z.string().min(1),
		primerNombre: z.string().trim().min(1).optional(),
		apellidos: z.string().trim().min(1).optional(),
		contacto: z.string().trim().email("Email inválido").toLowerCase().optional(),
		direccion: z.string().trim().min(1).optional(),
		telefono: phoneSchema.optional(),
		provincia: z.enum(PROVINCIAS).optional(),
		canton: z.string().trim().min(1).optional(),
		estado: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
	})
	.superRefine((data, ctx) => {
		if (data.provincia && data.canton) {
			const cantones = CANTONES_BY_PROVINCIA[data.provincia]
			if (!cantones.includes(data.canton)) {
				ctx.addIssue({
					code: "custom",
					path: ["canton"],
					message: `Cantón no pertenece a ${data.provincia}`,
				})
			}
		}
	})

export type PedidoUpdateInput = z.infer<typeof pedidoUpdateSchema>

export const getPedidosSchema = z
	.object({
		search: z.string().optional(),
		estado: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
	})
	.optional()
	.default({})

export const getPedidoByIdSchema = z.object({
	id: z.string().min(1),
	token: z.string().optional(),
})

export const trackingTokenSchema = z.object({
	token: z.string().trim().min(1, "Token requerido"),
})
