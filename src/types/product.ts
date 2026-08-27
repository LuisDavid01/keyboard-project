export interface Product {
	id: string
	name: string
	price: number
	status: string
	image: string
	slug: string
	cantidad?: number | null
	tipoProducto?: ProductoTipoId
}

export interface ProductImage {
	id: number
	imagen: string
}

import type { ProductoTipoId } from "#/constants/product-tipos"

export interface ProductRow {
	id: number
	nombre: string
	descripcion: string
	destacado: boolean
	categoria: number
	precio: string
	cantidad: number | null
	tipoProducto: ProductoTipoId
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
	cantidad?: number | null
	tipoProducto: ProductoTipoId
	imagenes: string[]
}

export interface UpdateProductInput {
	id: number
	nombre?: string
	descripcion?: string
	destacado?: boolean
	categoria?: number
	precio?: string
	cantidad?: number | null
	tipoProducto?: ProductoTipoId
	imagenes?: { id?: number; imagen: string }[]
}
