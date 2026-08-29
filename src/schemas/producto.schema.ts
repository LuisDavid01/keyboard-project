import { z } from "zod"

const valorSchema = z.object({
	valor: z.string().trim().min(1, "Valor requerido"),
	precioExtra: z
		.string()
		.trim()
		.optional()
		.default("0")
		.refine((v) => !isNaN(Number(v)) && Number(v) >= 0, "Precio extra debe ser >= 0"),
	cantidad: z.number().int().min(0).nullable().optional(),
	orden: z.number().int().optional(),
	activo: z.boolean().optional(),
	id: z.number().optional(),
})

const opcionSchema = z
	.object({
		nombre: z.string().trim().min(1, "Nombre de opción requerido"),
		required: z.boolean().optional().default(true),
		orden: z.number().int().optional().default(0),
		valores: z.array(valorSchema).min(1, "Al menos un valor"),
		id: z.number().optional(),
	})
	.superRefine((op, ctx) => {
		const seen = new Set<string>()
		for (const v of op.valores) {
			const key = v.valor.trim().toLowerCase()
			if (seen.has(key)) {
				ctx.addIssue({
					code: "custom",
					path: ["valores"],
					message: `Valor duplicado "${v.valor}" en opción "${op.nombre}"`,
				})
			}
			seen.add(key)
		}
	})

export const productCreateSchema = z
	.object({
		nombre: z.string().trim().min(1, "El nombre es requerido"),
		descripcion: z.string().trim().min(1, "La descripción es requerida"),
		destacado: z.boolean().optional().default(false),
		categoria: z.number().int().positive("Seleccione una categoría"),
		precio: z
			.string()
			.trim()
			.min(1, "El precio es requerido")
			.refine((v) => !isNaN(Number(v)) && Number(v) > 0, "El precio debe ser > 0"),
		pesoEstimado: z.number().int().min(1).optional().default(1),
		tipoProducto: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
		imagenes: z
			.array(z.object({ id: z.number().optional(), imagen: z.string().trim().min(1, "Imagen requerida") }))
			.optional()
			.default([]),
		opciones: z.array(opcionSchema).min(1, "Debe tener al menos una opción"),
	})
	.superRefine((data, ctx) => {
		for (const op of data.opciones) {
			for (const v of op.valores) {
				if (
					data.tipoProducto === 2 &&
					(v.cantidad === undefined ||
						v.cantidad === null ||
						!Number.isInteger(v.cantidad) ||
						v.cantidad < 0)
				) {
					// tipo 2 (Disponible) requiere cantidad int >=0, null no permitido
					// pero allow null unlimited only for other tipos; for tipo 2 we enforce
					if (v.cantidad == null) {
						ctx.addIssue({
							code: "custom",
							path: ["opciones"],
							message: `Cantidad entera >=0 requerida para "${v.valor}" (Disponible)`,
						})
					}
				}
			}
		}
	})

export type ProductCreateInput = z.infer<typeof productCreateSchema>

export const productUpdateSchema = z.object({
	id: z.number().int().positive(),
	nombre: z.string().trim().min(1).optional(),
	descripcion: z.string().trim().min(1).optional(),
	destacado: z.boolean().optional(),
	categoria: z.number().int().positive().optional(),
	precio: z
		.string()
		.trim()
		.min(1)
		.refine((v) => !isNaN(Number(v)) && Number(v) > 0, "El precio debe ser > 0")
		.optional(),
	pesoEstimado: z.number().int().min(1).optional(),
	tipoProducto: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]).optional(),
	imagenes: z.array(z.object({ id: z.number().optional(), imagen: z.string().trim().min(1) })).optional(),
	opciones: z.array(opcionSchema).optional(),
})

export type ProductUpdateInput = z.infer<typeof productUpdateSchema>

export const getProductosPaginadosSchema = z.object({
	search: z.string().optional(),
	categoriaIds: z.array(z.number().int()).optional(),
	page: z.number().int().min(1).optional().default(1),
	pageSize: z.number().int().min(1).max(100).optional().default(20),
})

export const newsletterSchema = z.object({
	email: z.string().trim().email("Email inválido").toLowerCase(),
	turnstileToken: z.string().trim().min(1, "Verificación anti-bot requerida"),
})
