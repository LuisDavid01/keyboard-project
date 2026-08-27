export interface ProveedorRow {
	id: number
	nombre: string
	descripcion: string
	precioPorPeso: string
	precioFijo: string
	enviaLocal: boolean
	createdAt: Date
	updatedAt: Date
}

export interface CreateProveedorInput {
	nombre: string
	descripcion: string
	precioPorPeso: string
	precioFijo: string
	enviaLocal: boolean
}

export interface UpdateProveedorInput {
	id: number
	nombre?: string
	descripcion?: string
	precioPorPeso?: string
	precioFijo?: string
	enviaLocal?: boolean
}
