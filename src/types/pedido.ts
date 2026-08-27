import type { PedidoEstado } from "#/constants/pedido-estados"

export interface PedidoProductoRow {
	id: string
	pedidoId: string
	productoId: number
	cantidad: number
	nombre: string
	precio: string
	descripcion: string
}

export interface PedidoRow {
	id: string
	estado: PedidoEstado
	activo: boolean
	contacto: string
	direccion: string
	telefono: string
	envio: string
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
	contacto: string
	direccion: string
	telefono: string
	proveedorId: number
	productos: { productoId: number; cantidad: number }[]
}

export interface UpdatePedidoInput {
	id: string
	contacto?: string
	direccion?: string
	telefono?: string
	estado?: PedidoEstado
}
