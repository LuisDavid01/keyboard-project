import { z } from "zod"
import { PROVINCIAS } from "#/constants/provincias"
import { PEDIDO_ESTADO_IDS } from "#/constants/pedido-estados"
import { PRODUCT_TIPO_IDS } from "#/constants/product-tipos"

export const provinciaSchema = z.enum(PROVINCIAS)
export const pedidoEstadoSchema = z.union([
	z.literal(0),
	z.literal(1),
	z.literal(2),
	z.literal(3),
	z.literal(4),
])
export const productoTipoSchema = z.union([
	z.literal(1),
	z.literal(2),
	z.literal(3),
	z.literal(4),
])

// keep for type inference elsewhere
export const _PEDIDO_ESTADO_IDS = PEDIDO_ESTADO_IDS
export const _PRODUCT_TIPO_IDS = PRODUCT_TIPO_IDS

export const emailSchema = z.string().trim().min(1, "Email es requerido").email("Email inválido").toLowerCase()
export const phoneSchema = z
	.string()
	.trim()
	.min(1, "Teléfono es requerido")
	.transform((v) => v.replace(/\D/g, ""))
	.pipe(z.string().length(8, "Teléfono debe tener 8 dígitos"))
export const precioStringSchema = z
	.string()
	.trim()
	.min(1, "Precio es requerido")
	.refine((v) => !isNaN(Number(v)) && Number(v) >= 0, "Precio debe ser >= 0")
