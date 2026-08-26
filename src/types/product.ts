export interface Product {
	id: string
	name: string
	price: number
	status: string
	image: string
	slug: string
}

export interface ProductRow {
	id: number
	nombre: string
	descripcion: string
	categoria: number
	precio: string
	createdAt: Date
	updatedAt: Date
	categoriaNombre: string
}

export interface CreateProductInput {
	nombre: string
	descripcion: string
	categoria: number
	precio: string
}

export interface UpdateProductInput {
	id: number
	nombre?: string
	descripcion?: string
	categoria?: number
	precio?: string
}
