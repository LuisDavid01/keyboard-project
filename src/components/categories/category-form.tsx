import { useForm } from "@tanstack/react-form"
import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"
import { Label } from "#/components/ui/label"
import type { Category } from "#/types/category"

interface CategoryFormProps {
	initialData?: Category
	onSubmit: (data: { nombre: string }) => void
	isPending: boolean
	onCancel: () => void
}

export function CategoryForm({
	initialData,
	onSubmit,
	isPending,
	onCancel,
}: CategoryFormProps) {
	const form = useForm({
		defaultValues: {
			nombre: initialData?.nombre ?? "",
		},
		onSubmit: async ({ value }) => {
			onSubmit(value)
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
							placeholder="Nombre de la categoría"
						/>
						{field.state.meta.errors.map((error) => (
							<p key={error} className="text-xs text-destructive">
								{error}
							</p>
						))}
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
