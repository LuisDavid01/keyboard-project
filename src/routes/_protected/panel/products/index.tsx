import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "#/components/ui/button"
import { IconPlus } from "@tabler/icons-react"
import {
	useProductos,
	useProductoById,
	useCreateProducto,
	useUpdateProducto,
	useDeleteProducto,
} from "#/hooks/use-productos"
import { ProductTable } from "#/components/products/product-table"
import { ProductDialog } from "#/components/products/product-dialog"
import type { ProductRow } from "#/types/product"
import type { ProductoTipoId } from "#/constants/product-tipos"

export const Route = createFileRoute("/_protected/panel/products/")({
	component: RouteComponent,
})

function RouteComponent() {
	const [dialogOpen, setDialogOpen] = useState(false)
	const [dialogMode, setDialogMode] = useState<"create" | "edit">("create")
	const [selectedProduct, setSelectedProduct] = useState<
		ProductRow | undefined
	>(undefined)
	const [editingId, setEditingId] = useState<number | null>(null)

	const {
		data: productos = [],
		isLoading,
		isError,
		error,
		refetch,
	} = useProductos()

	const { data: editingProduct, isLoading: isLoadingEdit } = useProductoById(
		editingId ?? 0,
	)

	const createMutation = useCreateProducto()
	const updateMutation = useUpdateProducto()
	const deleteMutation = useDeleteProducto()

	const handleCreate = () => {
		setDialogMode("create")
		setSelectedProduct(undefined)
		setEditingId(null)
		setDialogOpen(true)
	}

	const handleEdit = (product: ProductRow) => {
		setDialogMode("edit")
		setEditingId(product.id)
	}

	// When the full product data arrives, open the dialog
	if (dialogMode === "edit" && editingId && editingProduct && !dialogOpen) {
		setSelectedProduct(editingProduct as unknown as ProductRow)
		setDialogOpen(true)
		setEditingId(null)
	}

	const handleDelete = (id: number) => {
		if (!confirm("¿Eliminar este producto?")) return
		deleteMutation.mutate(
			{ data: { id } },
			{
				onSuccess: () => toast.success("Producto eliminado"),
				onError: (err) => toast.error(err.message),
			},
		)
	}

	const handleSubmit = (data: {
		nombre: string
		descripcion: string
		destacado: boolean
		categoria: number
		precio: string
		cantidad: number | null
		tipoProducto: ProductoTipoId
		imagenes: { id?: number; imagen: string }[]
	}) => {
		if (dialogMode === "create") {
			createMutation.mutate(
				{
					data: {
						...data,
						imagenes: data.imagenes.map((img) => img.imagen),
					},
				},
				{
					onSuccess: () => {
						toast.success("Producto creado")
						setDialogOpen(false)
					},
					onError: (err) => toast.error(err.message),
				},
			)
		} else if (selectedProduct) {
			updateMutation.mutate(
				{ data: { id: selectedProduct.id, ...data } },
				{
					onSuccess: () => {
						toast.success("Producto actualizado")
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
				<h1 className="text-lg font-semibold">Productos</h1>
				<Button onClick={handleCreate}>
					<IconPlus />
					Nuevo Producto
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
						{error.message || "Error al cargar productos"}
					</p>
					<Button variant="outline" size="sm" onClick={() => refetch()}>
						Reintentar
					</Button>
				</div>
			)}

			{!isLoading && !isError && productos.length === 0 && (
				<div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8">
					<p className="text-sm text-muted-foreground">
						No hay productos creados
					</p>
					<Button size="sm" onClick={handleCreate}>
						<IconPlus />
						Crear primer producto
					</Button>
				</div>
			)}

			{!isLoading && !isError && productos.length > 0 && (
				<ProductTable
					products={productos as unknown as ProductRow[]}
					onEdit={handleEdit}
					onDelete={handleDelete}
					isDeleting={deleteMutation.isPending}
				/>
			)}

			{isLoadingEdit && editingId && (
				<div className="flex items-center justify-center py-4">
					<p className="text-sm text-muted-foreground">Cargando producto...</p>
				</div>
			)}

			<ProductDialog
				open={dialogOpen}
				onOpenChange={setDialogOpen}
				mode={dialogMode}
				initialData={selectedProduct}
				onSubmit={handleSubmit}
				isPending={isPending}
			/>
		</div>
	)
}
