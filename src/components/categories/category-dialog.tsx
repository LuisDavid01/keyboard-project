import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "#/components/ui/dialog"
import { CategoryForm } from "#/components/categories/category-form"
import type { Category } from "#/types/category"

interface CategoryDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	mode: "create" | "edit"
	initialData?: Category
	onSubmit: (data: { nombre: string }) => void
	isPending: boolean
}

export function CategoryDialog({
	open,
	onOpenChange,
	mode,
	initialData,
	onSubmit,
	isPending,
}: CategoryDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						{mode === "create" ? "Nueva Categoría" : "Editar Categoría"}
					</DialogTitle>
					<DialogDescription>
						{mode === "create"
							? "Crea una nueva categoría para tus productos."
							: "Modifica el nombre de la categoría."}
					</DialogDescription>
				</DialogHeader>
				<CategoryForm
					initialData={initialData}
					onSubmit={onSubmit}
					isPending={isPending}
					onCancel={() => onOpenChange(false)}
				/>
			</DialogContent>
		</Dialog>
	)
}
