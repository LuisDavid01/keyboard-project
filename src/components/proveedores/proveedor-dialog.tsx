import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
} from "#/components/ui/dialog"
import { ProveedorForm } from "#/components/proveedores/proveedor-form"
import type { ProveedorRow } from "#/types/proveedor"

interface ProveedorDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	mode: "create" | "edit"
	initialData?: ProveedorRow
	onSubmit: (data: {
		nombre: string
		descripcion: string
		precioPorPeso: string
		precioFijo: string
		enviaLocal: boolean
	}) => void
	isPending: boolean
}

export function ProveedorDialog({
	open,
	onOpenChange,
	mode,
	initialData,
	onSubmit,
	isPending,
}: ProveedorDialogProps) {
	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>
						{mode === "create" ? "Nuevo Proveedor" : "Editar Proveedor"}
					</DialogTitle>
					<DialogDescription>
						{mode === "create"
							? "Agrega un nuevo proveedor de envío."
							: "Modifica los datos del proveedor."}
					</DialogDescription>
				</DialogHeader>
				<ProveedorForm
					initialData={initialData}
					onSubmit={onSubmit}
					isPending={isPending}
					onCancel={() => onOpenChange(false)}
				/>
			</DialogContent>
		</Dialog>
	)
}
