import type { Category } from "#/types/category"
import { Button } from "#/components/ui/button"
import { IconPencil, IconTrash } from "@tabler/icons-react"

interface CategoryTableProps {
	categories: Category[]
	onEdit: (category: Category) => void
	onDelete: (id: number) => void
	isDeleting: boolean
}

export function CategoryTable({
	categories,
	onEdit,
	onDelete,
	isDeleting,
}: CategoryTableProps) {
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
							Creado
						</th>
						<th className="h-9 px-3 text-right align-middle font-medium text-muted-foreground">
							Acciones
						</th>
					</tr>
				</thead>
				<tbody>
					{categories.map((cat) => (
						<tr
							key={cat.id}
							className="border-b transition-colors hover:bg-muted/50"
						>
							<td className="p-3 align-middle">{cat.id}</td>
							<td className="p-3 align-middle font-medium">{cat.nombre}</td>
							<td className="p-3 align-middle text-muted-foreground">
								{new Date(cat.createdAt).toLocaleDateString("es-PE")}
							</td>
							<td className="p-3 align-middle text-right">
								<div className="flex justify-end gap-1">
									<Button
										variant="ghost"
										size="icon-xs"
										onClick={() => onEdit(cat)}
									>
										<IconPencil />
									</Button>
									<Button
										variant="destructive"
										size="icon-xs"
										onClick={() => onDelete(cat.id)}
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
