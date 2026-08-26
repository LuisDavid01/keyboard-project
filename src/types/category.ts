export interface Category {
	id: number
	nombre: string
	createdAt: Date
	updatedAt: Date
}

export interface CreateCategoryInput {
	nombre: string
}

export interface UpdateCategoryInput {
	id: number
	nombre: string
}
