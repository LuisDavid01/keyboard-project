import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "#/components/ui/button"
import { IconPlus } from "@tabler/icons-react"
import {
	useCategorias,
	useCreateCategoria,
	useUpdateCategoria,
	useDeleteCategoria,
} from "#/hooks/use-categorias"
import { CategoryTable } from "#/components/categories/category-table"
import { CategoryDialog } from "#/components/categories/category-dialog"
import type { Category } from "#/types/category"

export const Route = createFileRoute("/_protected/panel/categories/")({
	component: RouteComponent,
})

function RouteComponent() {
	const [dialogOpen, setDialogOpen] = useState(false)
	const [dialogMode, setDialogMode] = useState<"create" | "edit">("create")
	const [selectedCategory, setSelectedCategory] = useState<
		Category | undefined
	>(undefined)

	const {
		data: categorias = [],
		isLoading,
		isError,
		error,
		refetch,
	} = useCategorias()

	const createMutation = useCreateCategoria()
	const updateMutation = useUpdateCategoria()
	const deleteMutation = useDeleteCategoria()

	const handleCreate = () => {
		setDialogMode("create")
		setSelectedCategory(undefined)
		setDialogOpen(true)
	}

	const handleEdit = (category: Category) => {
		setDialogMode("edit")
		setSelectedCategory(category)
		setDialogOpen(true)
	}

	const handleDelete = (id: number) => {
		if (!confirm("¿Eliminar esta categoría?")) return
		deleteMutation.mutate(
			{ data: { id } },
			{
				onSuccess: () => toast.success("Categoría eliminada"),
				onError: (err) => toast.error(err.message),
			},
		)
	}

	const handleSubmit = (data: { nombre: string }) => {
		if (dialogMode === "create") {
			createMutation.mutate(
				{ data },
				{
					onSuccess: () => {
						toast.success("Categoría creada")
						setDialogOpen(false)
					},
					onError: (err) => toast.error(err.message),
				},
			)
		} else if (selectedCategory) {
			updateMutation.mutate(
				{ data: { id: selectedCategory.id, ...data } },
				{
					onSuccess: () => {
						toast.success("Categoría actualizada")
						setDialogOpen(false)
					},
					onError: (err) => toast.error(err.message),
				},
			)
		}
	}

	const isPending =
		createMutation.isPending || updateMutation.isPending || deleteMutation.isPending

	return (
		<div className="flex flex-1 flex-col gap-4 p-4 pt-0">
			<div className="flex items-center justify-between">
				<h1 className="text-lg font-semibold">Categorías</h1>
				<Button onClick={handleCreate}>
					<IconPlus />
					Nueva Categoría
				</Button>
			</div>

			{isLoading && (
				<div className="flex items-center justify-center py-12">
					<p className="text-sm text-muted-foreground">Cargando...</p>
				</div>
			)}

			{isError && (
				<div className="flex flex-col items-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-8">
					<p className="text-sm text-destructive">
						{error.message || "Error al cargar categorías"}
					</p>
					<Button variant="outline" size="sm" onClick={() => refetch()}>
						Reintentar
					</Button>
				</div>
			)}

			{!isLoading && !isError && categorias.length === 0 && (
				<div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8">
					<p className="text-sm text-muted-foreground">
						No hay categorías creadas
					</p>
					<Button size="sm" onClick={handleCreate}>
						<IconPlus />
						Crear primera categoría
					</Button>
				</div>
			)}

			{!isLoading && !isError && categorias.length > 0 && (
				<CategoryTable
					categories={categorias}
					onEdit={handleEdit}
					onDelete={handleDelete}
					isDeleting={deleteMutation.isPending}
				/>
			)}

			<CategoryDialog
				open={dialogOpen}
				onOpenChange={setDialogOpen}
				mode={dialogMode}
				initialData={selectedCategory}
				onSubmit={handleSubmit}
				isPending={isPending}
			/>
		</div>
	)
}
