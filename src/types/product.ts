import type { ProductoTipoId } from "#/constants/product-tipos"

export interface ProductoOpcionValor {
	id: number
	valor: string
	orden: number
	activo: boolean
	cantidad: number | null
	precioExtra: string
}

export interface ProductoOpcion {
	id: number
	nombre: string
	required: boolean
	orden: number
	valores: ProductoOpcionValor[]
}

export interface Product {
	id: string
	name: string
	price: number
	priceMin?: number | null
	priceMax?: number | null
	status: string
	image: string
	slug: string
	tipoProducto?: ProductoTipoId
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
	pesoEstimado: number
	tipoProducto: ProductoTipoId | number
	createdAt: Date
	updatedAt: Date
	categoriaNombre: string
	imagenes?: ProductImage[]
	opciones?: ProductoOpcion[]
	precioMin?: string
	precioMax?: string
}

export interface CreateProductoOpcionValorInput {
	valor: string
	orden?: number
	activo?: boolean
	cantidad?: number | null
	precioExtra?: string
}

export interface CreateProductoOpcionInput {
	nombre: string
	required?: boolean
	orden?: number
	valores: CreateProductoOpcionValorInput[]
}

export interface CreateProductInput {
	nombre: string
	descripcion: string
	destacado: boolean
	categoria: number
	precio: string
	pesoEstimado: number
	tipoProducto: ProductoTipoId
	imagenes: { id?: number; imagen: string }[]
	opciones: CreateProductoOpcionInput[]
}

export interface UpdateProductInput {
	id: number
	nombre?: string
	descripcion?: string
	destacado?: boolean
	categoria?: number
	precio?: string
	pesoEstimado?: number
	tipoProducto?: ProductoTipoId
	imagenes?: { id?: number; imagen: string }[]
	opciones?: CreateProductoOpcionInput[]
}
