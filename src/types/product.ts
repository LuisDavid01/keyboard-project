export interface Product {
	id: string
	name: string
	price: number
	status: string
	image: string
	slug: string
}

export interface ProductImage {
	id: number
	imagen: string
}

export interface ProductRow {
	id: number
	nombre: string
	descripcion: string
	destacado: boolean
	categoria: number
	precio: string
	createdAt: Date
	updatedAt: Date
	categoriaNombre: string
	imagenes?: ProductImage[]
}

export interface CreateProductInput {
	nombre: string
	descripcion: string
	destacado: boolean
	categoria: number
	precio: string
	imagenes: string[]
}

export interface UpdateProductInput {
	id: number
	nombre?: string
	descripcion?: string
	destacado?: boolean
	categoria?: number
	precio?: string
	imagenes?: { id?: number; imagen: string }[]
}
