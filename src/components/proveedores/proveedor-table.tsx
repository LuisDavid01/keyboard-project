import type { ProveedorRow } from "#/types/proveedor"
import { Button } from "#/components/ui/button"
import { IconPencil, IconTrash } from "@tabler/icons-react"

interface ProveedorTableProps {
	proveedores: ProveedorRow[]
	onEdit: (proveedor: ProveedorRow) => void
	onDelete: (id: number) => void
	isDeleting: boolean
}

export function ProveedorTable({
	proveedores,
	onEdit,
	onDelete,
	isDeleting,
}: ProveedorTableProps) {
	return (
		<div className="rounded-lg border ring-1 ring-foreground/10">
			<table className="w-full caption-bottom text-xs">
				<thead className="border-b border-border">
					<tr className="border-b transition-colors">
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							ID
						</th>
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							Nombre
						</th>
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							Descripción
						</th>
						<th className="h-9 px-3 text-right align-middle font-medium text-muted-foreground">
							Precio/Peso
						</th>
						<th className="h-9 px-3 text-right align-middle font-medium text-muted-foreground">
							Precio Fijo
						</th>
						<th className="h-9 px-3 text-center align-middle font-medium text-muted-foreground">
							Envía Local
						</th>
						<th className="h-9 px-3 text-right align-middle font-medium text-muted-foreground">
							Acciones
						</th>
					</tr>
				</thead>
				<tbody>
					{proveedores.map((prov) => (
						<tr
							key={prov.id}
							className="border-b transition-colors hover:bg-muted/50"
						>
							<td className="p-3 align-middle">{prov.id}</td>
							<td className="p-3 align-middle font-medium">{prov.nombre}</td>
							<td className="p-3 align-middle text-muted-foreground max-w-[200px] truncate">
								{prov.descripcion}
							</td>
							<td className="p-3 align-middle text-right font-medium">
								S/. {Number(prov.precioPorPeso).toFixed(2)}
							</td>
							<td className="p-3 align-middle text-right font-medium">
								S/. {Number(prov.precioFijo).toFixed(2)}
							</td>
							<td className="p-3 align-middle text-center">
								<span
									className={`inline-flex items-center rounded-md px-2 py-0.5 text-[0.65rem] font-medium ${prov.enviaLocal ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}
								>
									{prov.enviaLocal ? "Sí" : "No"}
								</span>
							</td>
							<td className="p-3 align-middle text-right">
								<div className="flex justify-end gap-1">
									<Button
										variant="ghost"
										size="icon-xs"
										onClick={() => onEdit(prov)}
									>
										<IconPencil />
									</Button>
									<Button
										variant="destructive"
										size="icon-xs"
										onClick={() => onDelete(prov.id)}
										disabled={isDeleting}
									>
										<IconTrash />
									</Button>
								</div>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}
