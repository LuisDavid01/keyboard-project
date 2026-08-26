import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
	getCategorias,
	getCategoriaById,
	createCategoria,
	updateCategoria,
	deleteCategoria,
} from "#/functions/categorias.functions"

export function useCategorias(search?: string) {
	return useQuery({
		queryKey: ["categorias", search],
		queryFn: () => getCategorias({ data: { search } }),
	})
}

export function useCategoriaById(id: number) {
	return useQuery({
		queryKey: ["categorias", id],
		queryFn: () => getCategoriaById({ data: { id } }),
		enabled: !!id,
	})
}

export function useCreateCategoria() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: createCategoria,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["categorias"] })
		},
	})
}

export function useUpdateCategoria() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: updateCategoria,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["categorias"] })
		},
	})
}

export function useDeleteCategoria() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: deleteCategoria,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["categorias"] })
		},
	})
}
