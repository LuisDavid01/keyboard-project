import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { toast } from "sonner"
import { Button } from "#/components/ui/button"
import { IconPlus } from "@tabler/icons-react"
import {
	useProveedores,
	useCreateProveedor,
	useUpdateProveedor,
	useDeleteProveedor,
} from "#/hooks/use-proveedores"
import { ProveedorTable } from "#/components/proveedores/proveedor-table"
import { ProveedorDialog } from "#/components/proveedores/proveedor-dialog"
import type { ProveedorRow } from "#/types/proveedor"

export const Route = createFileRoute("/_protected/panel/proveedores/")({
	component: RouteComponent,
})

function RouteComponent() {
	const [dialogOpen, setDialogOpen] = useState(false)
	const [dialogMode, setDialogMode] = useState<"create" | "edit">("create")
	const [selectedProveedor, setSelectedProveedor] = useState<
		ProveedorRow | undefined
	>(undefined)

	const {
		data: proveedores = [],
		isLoading,
		isError,
		error,
		refetch,
	} = useProveedores()

	const createMutation = useCreateProveedor()
	const updateMutation = useUpdateProveedor()
	const deleteMutation = useDeleteProveedor()

	const handleCreate = () => {
		setDialogMode("create")
		setSelectedProveedor(undefined)
		setDialogOpen(true)
	}

	const handleEdit = (proveedor: ProveedorRow) => {
		setDialogMode("edit")
		setSelectedProveedor(proveedor)
		setDialogOpen(true)
	}

	const handleDelete = (id: number) => {
		if (!confirm("¿Eliminar este proveedor?")) return
		deleteMutation.mutate(
			{ data: { id } },
			{
				onSuccess: () => toast.success("Proveedor eliminado"),
				onError: (err) => toast.error(err.message),
			},
		)
	}

	const handleSubmit = (data: {
		nombre: string
		descripcion: string
		precioPorPeso: string
		precioFijo: string
		enviaLocal: boolean
	}) => {
		if (dialogMode === "create") {
			createMutation.mutate(
				{ data },
				{
					onSuccess: () => {
						toast.success("Proveedor creado")
						setDialogOpen(false)
					},
					onError: (err) => toast.error(err.message),
				},
			)
		} else if (selectedProveedor) {
			updateMutation.mutate(
				{ data: { id: selectedProveedor.id, ...data } },
				{
					onSuccess: () => {
						toast.success("Proveedor actualizado")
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
				<h1 className="text-lg font-semibold">Proveedores de envío</h1>
				<Button onClick={handleCreate}>
					<IconPlus />
					Nuevo Proveedor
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
						{error.message || "Error al cargar proveedores"}
					</p>
					<Button variant="outline" size="sm" onClick={() => refetch()}>
						Reintentar
					</Button>
				</div>
			)}

			{!isLoading && !isError && proveedores.length === 0 && (
				<div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8">
					<p className="text-sm text-muted-foreground">
						No hay proveedores creados
					</p>
					<Button size="sm" onClick={handleCreate}>
						<IconPlus />
						Crear primer proveedor
					</Button>
				</div>
			)}

			{!isLoading && !isError && proveedores.length > 0 && (
				<ProveedorTable
					proveedores={proveedores}
					onEdit={handleEdit}
					onDelete={handleDelete}
					isDeleting={deleteMutation.isPending}
				/>
			)}

			<ProveedorDialog
				open={dialogOpen}
				onOpenChange={setDialogOpen}
				mode={dialogMode}
				initialData={selectedProveedor}
				onSubmit={handleSubmit}
				isPending={isPending}
			/>
		</div>
	)
}
