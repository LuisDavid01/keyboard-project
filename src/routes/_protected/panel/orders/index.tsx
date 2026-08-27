import { createFileRoute, Link } from "@tanstack/react-router"
import { Button } from "#/components/ui/button"
import { IconPlus } from "@tabler/icons-react"
import { usePedidos } from "#/hooks/use-pedidos"
import { PedidoTable } from "#/components/orders/pedido-table"

export const Route = createFileRoute("/_protected/panel/orders/")({
	component: RouteComponent,
})

function RouteComponent() {
	const { data: pedidos = [], isLoading, isError, error, refetch } = usePedidos()

	return (
		<div className="flex flex-1 flex-col gap-4 p-4 pt-0">
			<div className="flex items-center justify-between">
				<h1 className="text-lg font-semibold">Órdenes</h1>
				<Link to="/panel/orders/new">
					<Button>
						<IconPlus />
						Nueva Orden
					</Button>
				</Link>
			</div>

			{isLoading && (
				<div className="flex items-center justify-center py-12">
					<p className="text-sm text-muted-foreground">Cargando...</p>
				</div>
			)}

			{isError && (
				<div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-8">
					<p className="text-sm text-destructive">{error.message || "Error al cargar órdenes"}</p>
					<Button variant="outline" size="sm" onClick={() => refetch()}>
						Reintentar
					</Button>
				</div>
			)}

			{!isLoading && !isError && pedidos.length === 0 && (
				<div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8">
					<p className="text-sm text-muted-foreground">No hay órdenes creadas</p>
					<Link to="/panel/orders/new">
						<Button size="sm">
							<IconPlus />
							Crear primera orden
						</Button>
					</Link>
				</div>
			)}

			{!isLoading && !isError && pedidos.length > 0 && <PedidoTable pedidos={pedidos as any} />}
		</div>
	)
}
