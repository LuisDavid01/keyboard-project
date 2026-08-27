import { useForm } from "@tanstack/react-form"
import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"
import { Label } from "#/components/ui/label"
import type { ProveedorRow } from "#/types/proveedor"

interface ProveedorFormProps {
	initialData?: ProveedorRow
	onSubmit: (data: {
		nombre: string
		descripcion: string
		precioPorPeso: string
		precioFijo: string
		enviaLocal: boolean
	}) => void
	isPending: boolean
	onCancel: () => void
}

export function ProveedorForm({
	initialData,
	onSubmit,
	isPending,
	onCancel,
}: ProveedorFormProps) {
	const form = useForm({
		defaultValues: {
			nombre: initialData?.nombre ?? "",
			descripcion: initialData?.descripcion ?? "",
			precioPorPeso: initialData?.precioPorPeso ?? "",
			precioFijo: initialData?.precioFijo ?? "0",
			enviaLocal: initialData?.enviaLocal ?? false,
		},
		onSubmit: async ({ value }) => {
			onSubmit({
				...value,
				precioPorPeso: String(value.precioPorPeso),
				precioFijo: String(value.precioFijo),
			})
		},
	})

	return (
		<form
			onSubmit={(e) => {
				e.preventDefault()
				e.stopPropagation()
				form.handleSubmit()
			}}
			className="flex flex-col gap-4"
		>
			<form.Field
				name="nombre"
				validators={{
					onChange: ({ value }) =>
						!value.trim() ? "El nombre es requerido" : undefined,
				}}
			>
				{(field) => (
					<div className="flex flex-col gap-1.5">
						<Label htmlFor={field.name}>Nombre</Label>
						<Input
							id={field.name}
							value={field.state.value}
							onChange={(e) => field.handleChange(e.target.value)}
							onBlur={field.handleBlur}
							placeholder="Nombre del proveedor"
						/>
						{field.state.meta.errors.map((error) => (
							<p key={error} className="text-xs text-destructive">
								{error}
							</p>
						))}
					</div>
				)}
			</form.Field>

			<form.Field
				name="descripcion"
				validators={{
					onChange: ({ value }) =>
						!value.trim() ? "La descripción es requerida" : undefined,
				}}
			>
				{(field) => (
					<div className="flex flex-col gap-1.5">
						<Label htmlFor={field.name}>Descripción</Label>
						<Input
							id={field.name}
							value={field.state.value}
							onChange={(e) => field.handleChange(e.target.value)}
							onBlur={field.handleBlur}
							placeholder="Descripción"
						/>
						{field.state.meta.errors.map((error) => (
							<p key={error} className="text-xs text-destructive">
								{error}
							</p>
						))}
					</div>
				)}
			</form.Field>

			<form.Field
				name="precioPorPeso"
				validators={{
					onChange: ({ value }) => {
						if (!value.trim()) return "El precio por peso es requerido"
						if (isNaN(Number(value))) return "Debe ser un número"
						if (Number(value) < 0) return "Debe ser mayor o igual a 0"
						return undefined
					},
				}}
			>
				{(field) => (
					<div className="flex flex-col gap-1.5">
						<Label htmlFor={field.name}>Precio por peso (S/)</Label>
						<Input
							id={field.name}
							type="number"
							step="0.01"
							min="0"
							value={field.state.value}
							onChange={(e) => field.handleChange(e.target.value)}
							onBlur={field.handleBlur}
							placeholder="0.00"
						/>
						{field.state.meta.errors.map((error) => (
							<p key={error} className="text-xs text-destructive">
								{error}
							</p>
						))}
					</div>
				)}
			</form.Field>

			<form.Field
				name="precioFijo"
				validators={{
					onChange: ({ value }) => {
						if (!value.trim()) return "El precio fijo es requerido"
						if (isNaN(Number(value))) return "Debe ser un número"
						if (Number(value) < 0) return "Debe ser mayor o igual a 0"
						return undefined
					},
				}}
			>
				{(field) => (
					<div className="flex flex-col gap-1.5">
						<Label htmlFor={field.name}>Precio fijo (S/)</Label>
						<Input
							id={field.name}
							type="number"
							step="0.01"
							min="0"
							value={field.state.value}
							onChange={(e) => field.handleChange(e.target.value)}
							onBlur={field.handleBlur}
							placeholder="0.00"
						/>
						{field.state.meta.errors.map((error) => (
							<p key={error} className="text-xs text-destructive">
								{error}
							</p>
						))}
					</div>
				)}
			</form.Field>

			<form.Field name="enviaLocal">
				{(field) => (
					<div className="flex items-center gap-2">
						<input
							type="checkbox"
							id={field.name}
							checked={field.state.value}
							onChange={(e) => field.handleChange(e.target.checked)}
							className="h-4 w-4 rounded border-input"
						/>
						<Label htmlFor={field.name}>Envía local</Label>
					</div>
				)}
			</form.Field>

			<div className="flex justify-end gap-2">
				<Button type="button" variant="outline" onClick={onCancel}>
					Cancelar
				</Button>
				<Button type="submit" disabled={isPending}>
					{isPending ? "Guardando..." : initialData ? "Actualizar" : "Crear"}
				</Button>
			</div>
		</form>
	)
}
