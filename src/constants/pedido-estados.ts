export const PEDIDO_ESTADOS = {
	0: "Cancelada",
	1: "Sin confirmar",
	2: "En proceso",
	3: "En tránsito",
	4: "Entregado",
} as const

export const PEDIDO_ESTADO_IDS = [0, 1, 2, 3, 4] as const

export type PedidoEstado = (typeof PEDIDO_ESTADO_IDS)[number]

export const PEDIDO_ESTADO_OPTIONS: readonly {
	value: PedidoEstado
	label: string
}[] = [
	{ value: 0, label: "Cancelada" },
	{ value: 1, label: "Sin confirmar" },
	{ value: 2, label: "En proceso" },
	{ value: 3, label: "En tránsito" },
	{ value: 4, label: "Entregado" },
]
