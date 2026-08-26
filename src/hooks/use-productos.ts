import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
	getProductos,
	getProductoById,
	createProducto,
	updateProducto,
	deleteProducto,
} from "#/functions/productos.functions"

export function useProductos(search?: string, categoria?: number) {
	return useQuery({
		queryKey: ["productos", search, categoria],
		queryFn: () => getProductos({ data: { search, categoria } }),
	})
}

export function useProductoById(id: number) {
	return useQuery({
		queryKey: ["productos", id],
		queryFn: () => getProductoById({ data: { id } }),
		enabled: !!id,
	})
}

export function useCreateProducto() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: createProducto,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["productos"] })
		},
	})
}

export function useUpdateProducto() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: updateProducto,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["productos"] })
		},
	})
}

export function useDeleteProducto() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: deleteProducto,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["productos"] })
		},
	})
}
