import type { ProductRow } from "#/types/product"
import { Button } from "#/components/ui/button"
import { IconPencil, IconTrash } from "@tabler/icons-react"
import { PRODUCT_TIPOS } from "#/constants/product-tipos"

interface ProductTableProps {
	products: ProductRow[]
	onEdit: (product: ProductRow) => void
	onDelete: (id: number) => void
	isDeleting: boolean
}

function rangoPrecio(prod: ProductRow): string {
	if (prod.precioMin != null && prod.precioMax != null && prod.precioMin !== prod.precioMax) {
		return `S/. ${Number(prod.precioMin).toFixed(2)} – ${Number(prod.precioMax).toFixed(2)}`
	}
	const precio = prod.precioMin ?? prod.precio
	return `S/. ${Number(precio).toFixed(2)}`
}

function stockResumen(prod: ProductRow): string {
	const opciones = prod.opciones ?? []
	const valores = opciones.flatMap((op) => op.valores)
	if (prod.tipoProducto === 1 || prod.tipoProducto === 3) return "—"
	if (prod.tipoProducto === 4) return "0"
	// Disponible: stock por valor; null = ilimitado
	if (valores.some((v) => v.cantidad == null)) return "∞"
	const total = valores.reduce((sum, v) => sum + (v.cantidad ?? 0), 0)
	return String(total)
}

export function ProductTable({
	products,
	onEdit,
	onDelete,
	isDeleting,
}: ProductTableProps) {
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
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							Categoría
						</th>
						<th className="h-9 px-3 text-center align-middle font-medium text-muted-foreground">
							Destacado
						</th>
						<th className="h-9 px-3 text-left align-middle font-medium text-muted-foreground">
							Tipo
						</th>
						<th className="h-9 px-3 text-center align-middle font-medium text-muted-foreground">
							Opciones
						</th>
						<th className="h-9 px-3 text-right align-middle font-medium text-muted-foreground">
							Precio
						</th>
						<th className="h-9 px-3 text-center align-middle font-medium text-muted-foreground">
							Stock
						</th>
						<th className="h-9 px-3 text-right align-middle font-medium text-muted-foreground">
							Acciones
						</th>
					</tr>
				</thead>
				<tbody>
					{products.map((prod) => (
						<tr
							key={prod.id}
							className="border-b transition-colors hover:bg-muted/50"
						>
							<td className="p-3 align-middle">{prod.id}</td>
							<td className="p-3 align-middle font-medium">{prod.nombre}</td>
							<td className="p-3 align-middle text-muted-foreground max-w-[200px] truncate">
								{prod.descripcion}
							</td>
							<td className="p-3 align-middle">
								<span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[0.65rem] font-medium">
									{prod.categoriaNombre}
								</span>
							</td>
							<td className="p-3 align-middle text-center">
								{prod.destacado && (
									<span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-[0.65rem] font-medium text-primary">
										Destacado
									</span>
								)}
							</td>
							<td className="p-3 align-middle">
								<span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[0.65rem] font-medium">
									{PRODUCT_TIPOS[prod.tipoProducto as keyof typeof PRODUCT_TIPOS]}
								</span>
							</td>
							<td className="p-3 align-middle text-center">
								<span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-[0.65rem] font-medium">
									{(prod.opciones ?? []).length}
								</span>
							</td>
							<td className="p-3 align-middle text-right font-medium">
								{rangoPrecio(prod)}
							</td>
							<td className="p-3 align-middle text-center">
								{stockResumen(prod)}
							</td>
							<td className="p-3 align-middle text-right">
								<div className="flex justify-end gap-1">
									<Button
										variant="ghost"
										size="icon-xs"
										onClick={() => onEdit(prod)}
									>
										<IconPencil />
									</Button>
									<Button
										variant="destructive"
										size="icon-xs"
										onClick={() => onDelete(prod.id)}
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
