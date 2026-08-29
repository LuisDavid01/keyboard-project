import type { PedidoEstado } from "#/constants/pedido-estados"
import type { SeleccionItem } from "#/server/schema"

export interface PedidoProductoRow {
	id: string
	pedidoId: string
	productoId: number
	seleccion: SeleccionItem[]
	opcionesDetalle: string
	precioUnitario: string
	cantidad: number
	nombre: string
	descripcion: string
}

export interface PedidoRow {
	id: string
	estado: PedidoEstado
	activo: boolean
	contacto: string // email
	primerNombre: string
	apellidos: string
	direccion: string
	telefono: string
	provincia: string
	canton: string
	methodo: string
	subtotal: string
	total: string
	proveedorId: number
	proveedorNombre: string
	createdAt: Date
	updatedAt: Date
}

export interface PedidoDetalle extends PedidoRow {
	productos: PedidoProductoRow[]
}

export interface CreatePedidoInput {
	primerNombre: string
	apellidos: string
	contacto: string // email
	direccion: string
	telefono: string
	provincia: string
	canton: string
	proveedorId: number
	productos: { productoId: number; seleccion: number[]; cantidad: number }[]
	turnstileToken: string
}

export interface UpdatePedidoInput {
	id: string
	primerNombre?: string
	apellidos?: string
	contacto?: string // email
	direccion?: string
	telefono?: string
	provincia?: string
	canton?: string
	estado?: PedidoEstado
}
