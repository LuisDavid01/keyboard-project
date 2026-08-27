import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
	getProductos,
	getProductosDestacados,
	getProductosPaginados,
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

export function useProductosDestacados() {
	return useQuery({
		queryKey: ["productos", "destacados"],
		queryFn: () => getProductosDestacados({ data: undefined }),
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

export function useProductosPaginados(
	categoriaIds?: number[],
	search?: string,
	page = 1,
	pageSize?: number,
) {
	return useQuery({
		queryKey: ["productos", "paginados", categoriaIds, search, page, pageSize],
		queryFn: () =>
			getProductosPaginados({ data: { categoriaIds, search, page, pageSize } }),
	})
}
