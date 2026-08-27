import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import {
	getPedidos,
	getPedidoById,
	createPedido,
	updatePedido,
} from "#/functions/pedidos.functions"

export function usePedidos(search?: string, estado?: number) {
	return useQuery({
		queryKey: ["pedidos", search, estado],
		queryFn: () => getPedidos({ data: { search, estado } }),
	})
}

export function usePedidoById(id: string) {
	return useQuery({
		queryKey: ["pedidos", id],
		queryFn: () => getPedidoById({ data: { id } }),
		enabled: !!id,
	})
}

export function useCreatePedido() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: createPedido,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["pedidos"] })
		},
	})
}

export function useUpdatePedido() {
	const queryClient = useQueryClient()
	return useMutation({
		mutationFn: updatePedido,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["pedidos"] })
		},
	})
}
