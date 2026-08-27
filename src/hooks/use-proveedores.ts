import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
	getProveedores,
	getProveedorById,
	createProveedor,
	updateProveedor,
	deleteProveedor,
} from "#/functions/proveedores.functions"

export function useProveedores(search?: string) {
	return useQuery({
		queryKey: ["proveedores", search],
		queryFn: () => getProveedores({ data: { search } }),
	})
}

export function useProveedorById(id: number) {
	return useQuery({
		queryKey: ["proveedores", id],
		queryFn: () => getProveedorById({ data: { id } }),
		enabled: !!id,
	})
}

export function useCreateProveedor() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: createProveedor,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["proveedores"] })
		},
	})
}

export function useUpdateProveedor() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: updateProveedor,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["proveedores"] })
		},
	})
}

export function useDeleteProveedor() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: deleteProveedor,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["proveedores"] })
		},
	})
}
