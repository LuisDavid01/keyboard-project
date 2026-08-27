import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "#/components/ui/dialog"
import { ProductForm } from "#/components/products/product-form"
import type { ProductRow } from "#/types/product"
import type { ProductoTipoId } from "#/constants/product-tipos"

interface ProductDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	mode: "create" | "edit"
	initialData?: ProductRow
	onSubmit: (data: {
		nombre: string
		descripcion: string
		destacado: boolean
		categoria: number
		precio: string
		cantidad: number | null
		tipoProducto: ProductoTipoId
		imagenes: { id?: number; imagen: string }[]
	}) => void
	isPending: boolean
}

export function ProductDialog({
	open,
	onOpenChange,
	mode,
	initialData,
	onSubmit,
	isPending,
}: ProductDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						{mode === "create" ? "Nuevo Producto" : "Editar Producto"}
					</DialogTitle>
					<DialogDescription>
						{mode === "create"
							? "Agrega un nuevo producto al catálogo."
							: "Modifica los datos del producto."}
					</DialogDescription>
				</DialogHeader>
				<ProductForm
					initialData={initialData}
					onSubmit={onSubmit}
					isPending={isPending}
					onCancel={() => onOpenChange(false)}
				/>
			</DialogContent>
		</Dialog>
	)
}
