import { Button } from "#/components/ui/button"
import { IconPencil } from "@tabler/icons-react"
import { PEDIDO_ESTADOS } from "#/constants/pedido-estados"
import type { PedidoRow } from "#/types/pedido"
import { Link } from "@tanstack/react-router"

interface PedidoTableProps {
	pedidos: PedidoRow[]
}

export function PedidoTable({ pedidos }: PedidoTableProps) {
	return (
		<div className="rounded-lg border ring-1 ring-foreground/10">
			<table className="w-full caption-bottom text-xs">
				<thead className="border-b border-border">
					<tr className="border-b transition-colors">
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							ID
						</th>
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							Estado
						</th>
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							Cliente
						</th>
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							Email
						</th>
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							Dirección
						</th>
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							Proveedor
						</th>
						<th className="h-9 px-3 text-right align-middle font-medium text-muted-foreground">
							Total
						</th>
						<th className="h-9 px-3 text-right align-middle font-medium text-muted-foreground">
							Acciones
						</th>
					</tr>
				</thead>
				<tbody>
					{pedidos.map((ped) => (
						<tr
							key={ped.id}
							className="border-b transition-colors hover:bg-muted/50"
						>
							<td className="p-3 align-middle font-mono text-[0.65rem]">{ped.id.slice(0, 8)}…</td>
							<td className="p-3 align-middle">
								<span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[0.65rem] font-medium">
									{PEDIDO_ESTADOS[ped.estado as keyof typeof PEDIDO_ESTADOS] ?? ped.estado}
								</span>
							</td>
							<td className="p-3 align-middle">{ped.primerNombre} {ped.apellidos}</td>
							<td className="p-3 align-middle max-w-[160px] truncate">{ped.contacto}</td>
							<td className="p-3 align-middle max-w-[150px] truncate text-muted-foreground">
								{ped.direccion}
							</td>
							<td className="p-3 align-middle">{ped.proveedorNombre}</td>
							<td className="p-3 align-middle text-right font-medium">
								S/. {Number(ped.total).toFixed(2)}
							</td>
							<td className="p-3 align-middle text-right">
								<Link to="/panel/orders/$orderId/edit" params={{ orderId: ped.id }}>
									<Button variant="ghost" size="icon-xs">
										<IconPencil />
									</Button>
								</Link>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}
