import { useState } from "react"
import { useForm } from "@tanstack/react-form"
import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"
import { Label } from "#/components/ui/label"
import { useCategorias } from "#/hooks/use-categorias"
import { IconPlus, IconTrash } from "@tabler/icons-react"
import type { ProductRow } from "#/types/product"
import { PRODUCT_TIPO_OPTIONS } from "#/constants/product-tipos"
import type { ProductoTipoId } from "#/constants/product-tipos"

interface ImageEntry {
	id?: number
	valor: string
}

	interface ProductFormProps {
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
	onCancel: () => void
}

export function ProductForm({
	initialData,
	onSubmit,
	isPending,
	onCancel,
}: ProductFormProps) {
	const { data: categorias = [] } = useCategorias()

	const [imagenes, setImagenes] = useState<ImageEntry[]>(() => {
		if (initialData?.imagenes) {
			return initialData.imagenes.map((img) => ({
				id: img.id,
				valor: img.imagen,
			}))
		}
		return []
	})

	const addImage = () => {
		setImagenes((prev) => [...prev, { valor: "" }])
	}

	const removeImage = (index: number) => {
		setImagenes((prev) => prev.filter((_, i) => i !== index))
	}

	const updateImage = (index: number, value: string) => {
		setImagenes((prev) =>
			prev.map((img, i) => (i === index ? { ...img, valor: value } : img)),
		)
	}

	const form = useForm({
		defaultValues: {
			nombre: initialData?.nombre ?? "",
			descripcion: initialData?.descripcion ?? "",
			destacado: initialData?.destacado ?? false,
			categoria: initialData?.categoria ?? 0,
			precio: initialData?.precio ?? "",
			cantidad: (initialData?.cantidad != null ? String(initialData.cantidad) : "") as string,
			tipoProducto: (initialData?.tipoProducto ?? 1) as ProductoTipoId,
		},
		onSubmit: async ({ value }) => {
			const imagenesFiltradas = imagenes
				.filter((img) => img.valor.trim() !== "")
				.map((img) => ({ id: img.id, imagen: img.valor.trim() }))
			const esSinStockFisico = value.tipoProducto === 1 || value.tipoProducto === 3
			const cantidadParsed = esSinStockFisico
				? null
				: value.cantidad === "" || value.cantidad == null
					? null
					: Number(value.cantidad)
			onSubmit({
				nombre: value.nombre,
				descripcion: value.descripcion,
				destacado: value.destacado,
				categoria: value.categoria,
				precio: String(value.precio),
				cantidad: cantidadParsed,
				tipoProducto: value.tipoProducto,
				imagenes: imagenesFiltradas,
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
							placeholder="Nombre del producto"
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
							placeholder="Descripción del producto"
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
				name="categoria"
				validators={{
					onChange: ({ value }) =>
						!value ? "Seleccione una categoría" : undefined,
				}}
			>
				{(field) => (
					<div className="flex flex-col gap-1.5">
						<Label htmlFor={field.name}>Categoría</Label>
						<select
							id={field.name}
							value={field.state.value}
							onChange={(e) => field.handleChange(Number(e.target.value))}
							onBlur={field.handleBlur}
							className="h-7 w-full rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30"
						>
							<option value={0}>Seleccionar...</option>
							{categorias.map((cat) => (
								<option key={cat.id} value={cat.id}>
									{cat.nombre}
								</option>
							))}
						</select>
						{field.state.meta.errors.map((error) => (
							<p key={error} className="text-xs text-destructive">
								{error}
							</p>
						))}
					</div>
				)}
			</form.Field>

			<form.Field
				name="tipoProducto"
				validators={{
					onChange: ({ value }) =>
						!value ? "Seleccione un tipo" : undefined,
				}}
			>
				{(field) => (
					<div className="flex flex-col gap-1.5">
						<Label htmlFor={field.name}>Tipo</Label>
						<select
							id={field.name}
							value={field.state.value}
							onChange={(e) =>
								field.handleChange(Number(e.target.value) as ProductoTipoId)
							}
							onBlur={field.handleBlur}
							className="h-7 w-full rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30"
						>
							{PRODUCT_TIPO_OPTIONS.map((opt) => (
								<option key={opt.value} value={opt.value}>
									{opt.label}
								</option>
							))}
						</select>
						{field.state.meta.errors.map((error) => (
							<p key={error} className="text-xs text-destructive">
								{error}
							</p>
						))}
					</div>
				)}
			</form.Field>

			<form.Field
				name="precio"
				validators={{
					onChange: ({ value }) => {
						if (!value.trim()) return "El precio es requerido"
						if (isNaN(Number(value))) return "El precio debe ser un número"
						if (Number(value) <= 0) return "El precio debe ser mayor a 0"
						return undefined
					},
				}}
			>
				{(field) => (
					<div className="flex flex-col gap-1.5">
						<Label htmlFor={field.name}>Precio (S/)</Label>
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

			{/* Cantidad: solo requerida para Disponible (2) y Sin stock (4); para Group Buy (1) / Pre-orden (3) es null y se oculta */}
			<form.Subscribe selector={(state) => state.values.tipoProducto}>
				{(tipoProducto) => {
					const esSinStockFisico = tipoProducto === 1 || tipoProducto === 3
					if (esSinStockFisico) return null
					return (
						<form.Field
							name="cantidad"
							validators={{
								onChange: ({ value }) => {
									if (value === "" || value == null) return "La cantidad es requerida para productos Disponibles"
									if (isNaN(Number(value))) return "La cantidad debe ser un número"
									if (!Number.isInteger(Number(value))) return "Debe ser entero"
									if (Number(value) < 0) return "Debe ser >= 0"
									return undefined
								},
							}}
						>
							{(field) => (
								<div className="flex flex-col gap-1.5">
									<Label htmlFor={field.name}>Cantidad (stock)</Label>
									<Input
										id={field.name}
										type="number"
										step="1"
										min="0"
										value={field.state.value}
										onChange={(e) => field.handleChange(e.target.value)}
										onBlur={field.handleBlur}
										placeholder="0"
									/>
									{field.state.meta.errors.map((error) => (
										<p key={error} className="text-xs text-destructive">
											{error}
										</p>
									))}
								</div>
							)}
						</form.Field>
					)
				}}
			</form.Subscribe>

			<form.Field name="destacado">
				{(field) => (
					<div className="flex items-center gap-2">
						<input
							type="checkbox"
							id={field.name}
							checked={field.state.value}
							onChange={(e) => field.handleChange(e.target.checked)}
							className="h-4 w-4 rounded border-input"
						/>
						<Label htmlFor={field.name}>Producto destacado</Label>
					</div>
				)}
			</form.Field>

			<div className="flex flex-col gap-1.5">
				<Label>Imágenes del producto</Label>
				<p className="text-xs text-muted-foreground">
					Links a imágenes. Los campos vacíos se ignoran al guardar.
				</p>
				<div className="flex flex-col gap-2">
					{imagenes.map((img, index) => (
						<div key={img.id ?? `new-${index}`} className="flex gap-2">
							<Input
								value={img.valor}
								onChange={(e) => updateImage(index, e.target.value)}
								placeholder="https://ejemplo.com/imagen.jpg"
								className="flex-1"
							/>
							<Button
								type="button"
								variant="destructive"
								size="icon-xs"
								onClick={() => removeImage(index)}
							>
								<IconTrash />
							</Button>
						</div>
					))}
				</div>
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={addImage}
					className="self-start"
				>
					<IconPlus />
					Agregar imagen
				</Button>
			</div>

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
