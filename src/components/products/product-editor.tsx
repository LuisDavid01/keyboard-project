import { useNavigate } from "@tanstack/react-router"
import { toast } from "sonner"
import { Button } from "#/components/ui/button"
import { ProductForm } from "#/components/products/product-form"
import {
	useProductoById,
	useCreateProducto,
	useUpdateProducto,
} from "#/hooks/use-productos"
import type { CreateProductInput } from "#/types/product"

interface ProductEditorProps {
	isEditing: boolean
	productId?: number
}

export function ProductEditor({ isEditing, productId }: ProductEditorProps) {
	const navigate = useNavigate()
	const {
		data: producto,
		isLoading,
		isError,
		error,
	} = useProductoById(isEditing && productId ? productId : 0)

	const createMutation = useCreateProducto()
	const updateMutation = useUpdateProducto()
	const isPending = createMutation.isPending || updateMutation.isPending

	const goBackToList = () => navigate({ to: "/panel/products" })

	const handleSubmit = (data: CreateProductInput) => {
		if (isEditing && productId) {
			updateMutation.mutate(
				{ data: { id: productId, ...data } },
				{
					onSuccess: () => {
						toast.success("Producto actualizado")
						goBackToList()
					},
					onError: (err) => toast.error(err.message),
				},
			)
		} else {
			createMutation.mutate(
				{ data },
				{
					onSuccess: () => {
						toast.success("Producto creado")
						goBackToList()
					},
					onError: (err) => toast.error(err.message),
				},
			)
		}
	}

	if (isEditing && isLoading) {
		return (
			<div className="flex flex-1 items-center justify-center p-8">
				<p className="text-sm text-muted-foreground">Cargando producto...</p>
			</div>
		)
	}

	if (isEditing && (isError || !producto)) {
		return (
			<div className="flex flex-1 flex-col items-center justify-center gap-3 p-8">
				<p className="text-sm text-destructive">
					{isError ? error.message : "Producto no encontrado"}
				</p>
				<Button variant="outline" onClick={goBackToList}>
					Volver
				</Button>
			</div>
		)
	}

	return (
		<div className="flex flex-1 flex-col gap-4 p-4 pt-0 max-w-3xl">
			<div className="flex items-center justify-between">
				<h1 className="text-lg font-semibold">
					{isEditing ? "Editar Producto" : "Nuevo Producto"}
				</h1>
				<Button variant="outline" onClick={goBackToList}>
					Volver
				</Button>
			</div>
			{isEditing && (
				<p className="text-sm text-muted-foreground">
					Modifica los datos del producto. Las opciones se reemplazan al guardar.
				</p>
			)}
			<ProductForm
				isEditing={isEditing}
				initialData={isEditing ? producto : undefined}
				onSubmit={handleSubmit}
				isPending={isPending}
				onCancel={goBackToList}
			/>
		</div>
	)
}
