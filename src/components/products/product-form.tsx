import { useEffect, useRef, useState } from "react"
import { useForm } from "@tanstack/react-form"
import { toast } from "sonner"
import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"
import { Label } from "#/components/ui/label"
import { useCategorias } from "#/hooks/use-categorias"
import { IconPhoto, IconPlus, IconTrash, IconUpload } from "@tabler/icons-react"
import { PRODUCT_TIPO_OPTIONS } from "#/constants/product-tipos"
import type { ProductoTipoId } from "#/constants/product-tipos"
import { uploadProductImages } from "#/functions/r2.functions"
import type {
	ProductRow,
	CreateProductInput,
} from "#/types/product"

const MAX_FILE_SIZE = 4 * 1024 * 1024 // 4MB
const ACCEPTED_MIMES = "image/jpeg,image/png,image/webp,image/avif,image/gif"

interface ImageEntry {
	id?: number
	valor: string
	file?: File
	preview?: string
}

interface ValorEntry {
	valor: string
	precioExtra: string
	cantidad: string
}

interface OpcionEntry {
	nombre: string
	required: boolean
	valores: ValorEntry[]
}

interface ProductFormProps {
	/** patrón isEditing: define si el formulario crea o actualiza */
	isEditing?: boolean
	initialData?: ProductRow
	onSubmit: (data: CreateProductInput) => void
	isPending: boolean
	onCancel: () => void
}

function mapOpcionesIniciales(initialData?: ProductRow): OpcionEntry[] {
	if (!initialData?.opciones) return []
	return initialData.opciones.map((op) => ({
		nombre: op.nombre,
		required: op.required,
		valores: op.valores.map((v) => ({
			valor: v.valor,
			precioExtra: String(Number(v.precioExtra)),
			cantidad: v.cantidad != null ? String(v.cantidad) : "",
		})),
	}))
}

export function ProductForm({
	isEditing = false,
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
				preview: img.imagen,
			}))
		}
		return []
	})
	const [isUploading, setIsUploading] = useState(false)
	const [isDragging, setIsDragging] = useState(false)
	const fileInputRef = useRef<HTMLInputElement>(null)

	// revocar object URLs al desmontar
	useEffect(() => {
		return () => {
			for (const img of imagenes) {
				if (img.preview && img.file) URL.revokeObjectURL(img.preview)
			}
		}
	}, [])

	const [opciones, setOpciones] = useState<OpcionEntry[]>(() =>
		mapOpcionesIniciales(initialData),
	)

	const addFiles = (files: FileList | File[]) => {
		const nuevos: ImageEntry[] = []
		for (const file of Array.from(files)) {
			if (!file.type.startsWith("image/")) {
				toast.error(`${file.name}: no es una imagen`)
				continue
			}
			if (file.size > MAX_FILE_SIZE) {
				toast.error(`${file.name}: excede el límite de 4MB`)
				continue
			}
			nuevos.push({ valor: "", file, preview: URL.createObjectURL(file) })
		}
		if (nuevos.length > 0) {
			setImagenes((prev) => [...prev, ...nuevos])
		}
	}

	const removeImage = (index: number) => {
		setImagenes((prev) => {
			const img = prev[index]
			if (img?.preview && img.file) URL.revokeObjectURL(img.preview)
			return prev.filter((_, i) => i !== index)
		})
	}

	// --- opciones: helpers ---
	const addOpcion = () => {
		setOpciones((prev) => [
			...prev,
			{ nombre: "", required: true, valores: [{ valor: "", precioExtra: "0", cantidad: "" }] },
		])
	}

	const removeOpcion = (index: number) => {
		setOpciones((prev) => prev.filter((_, i) => i !== index))
	}

	const updateOpcion = (index: number, patch: Partial<OpcionEntry>) => {
		setOpciones((prev) =>
			prev.map((op, i) => (i === index ? { ...op, ...patch } : op)),
		)
	}

	const addValor = (opIndex: number) => {
		setOpciones((prev) =>
			prev.map((op, i) =>
				i === opIndex
					? { ...op, valores: [...op.valores, { valor: "", precioExtra: "0", cantidad: "" }] }
					: op,
			),
		)
	}

	const removeValor = (opIndex: number, valIndex: number) => {
		setOpciones((prev) =>
			prev.map((op, i) =>
				i === opIndex
					? { ...op, valores: op.valores.filter((_, j) => j !== valIndex) }
					: op,
			),
		)
	}

	const updateValor = (opIndex: number, valIndex: number, patch: Partial<ValorEntry>) => {
		setOpciones((prev) =>
			prev.map((op, i) =>
				i === opIndex
					? {
							...op,
							valores: op.valores.map((v, j) => (j === valIndex ? { ...v, ...patch } : v)),
						}
					: op,
			),
		)
	}

	const form = useForm({
		defaultValues: {
			nombre: initialData?.nombre ?? "",
			descripcion: initialData?.descripcion ?? "",
			destacado: initialData?.destacado ?? false,
			categoria: initialData?.categoria ?? 0,
			precio: initialData?.precio ?? "",
			pesoEstimado: String(initialData?.pesoEstimado ?? 1),
			tipoProducto: initialData?.tipoProducto ?? 1,
		},
		onSubmit: async ({ value }) => {
			// Validaciones de opciones (client-side, el server revalida)
			if (opciones.length === 0) {
				alert("El producto debe tener al menos una opción")
				return
			}
			for (let i = 0; i < opciones.length; i++) {
				const op = opciones[i]!
				if (!op.nombre.trim()) {
					alert(`La opción ${i + 1} requiere un nombre`)
					return
				}
				if (op.valores.length === 0) {
					alert(`La opción "${op.nombre || i + 1}" requiere al menos un valor`)
					return
				}
				for (const v of op.valores) {
					if (!v.valor.trim()) {
						alert(`La opción "${op.nombre}" tiene un valor vacío`)
						return
					}
					if (isNaN(Number(v.precioExtra)) || Number(v.precioExtra) < 0) {
						alert(`Precio extra inválido en la opción "${op.nombre}"`)
						return
					}
					if (
						value.tipoProducto === 2 &&
						(v.cantidad === "" || !Number.isInteger(Number(v.cantidad)) || Number(v.cantidad) < 0)
					) {
						alert(`Cada valor de "${op.nombre}" requiere cantidad entera >= 0 (producto Disponible)`)
						return
					}
				}
			}

			const existentes = imagenes
				.filter((img) => !img.file && img.valor.trim() !== "")
				.map((img) => ({ id: img.id, imagen: img.valor.trim() }))

			const nuevas = imagenes.filter((img) => img.file)
			let urlsNuevas: { imagen: string }[] = []

			if (nuevas.length > 0) {
				setIsUploading(true)
				try {
					const fd = new FormData()
					for (const img of nuevas) {
						fd.append("files", img.file!)
					}
					const { urls } = await uploadProductImages({ data: fd })
					urlsNuevas = urls.map((u) => ({ imagen: u }))
				} catch (err) {
					toast.error(err instanceof Error ? err.message : "Error al subir imágenes")
					return
				} finally {
					setIsUploading(false)
				}
			}

			const imagenesFinales = [...existentes, ...urlsNuevas]

			const esSinStockFisico = value.tipoProducto === 1 || value.tipoProducto === 3

			onSubmit({
				nombre: value.nombre,
				descripcion: value.descripcion,
				destacado: value.destacado,
				categoria: value.categoria,
				precio: String(value.precio),
				pesoEstimado: Number(value.pesoEstimado),
				tipoProducto: value.tipoProducto as ProductoTipoId,
				imagenes: imagenesFinales,
				opciones: opciones.map((op, i) => ({
					nombre: op.nombre.trim(),
					required: op.required,
					orden: i,
					valores: op.valores.map((v, j) => ({
						valor: v.valor.trim(),
						orden: j,
						activo: true,
						// stock por valor: solo para Disponible (2); el resto null (ilimitado / no ordenable)
						cantidad:
							value.tipoProducto === 2
								? Number(v.cantidad)
								: esSinStockFisico || value.tipoProducto === 4
									? null
									: v.cantidad === ""
										? null
										: Number(v.cantidad),
						precioExtra: String(Number(v.precioExtra) || 0),
					})),
				})),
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

			<form.Field name="tipoProducto">
				{(field) => (
					<div className="flex flex-col gap-1.5">
						<Label htmlFor={field.name}>Tipo</Label>
						<select
							id={field.name}
							value={field.state.value}
							onChange={(e) =>
								field.handleChange(Number(e.target.value))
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
						<Label htmlFor={field.name}>Precio base (S/)</Label>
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
						<p className="text-xs text-muted-foreground">
							Precio base. El precio final = base + extras de los valores elegidos por el cliente.
						</p>
						{field.state.meta.errors.map((error) => (
							<p key={error} className="text-xs text-destructive">
								{error}
							</p>
						))}
					</div>
				)}
			</form.Field>

			<form.Field
				name="pesoEstimado"
				validators={{
					onChange: ({ value }) => {
						if (!value.trim()) return "El peso es requerido"
						if (!Number.isInteger(Number(value)) || Number(value) < 1) return "Peso debe ser entero >=1"
						return undefined
					},
				}}
			>
				{(field) => (
					<div className="flex flex-col gap-1.5">
						<Label htmlFor={field.name}>Peso estimado (g) *</Label>
						<Input
							id={field.name}
							type="number"
							step="1"
							min="1"
							value={field.state.value}
							onChange={(e) => field.handleChange(e.target.value)}
							onBlur={field.handleBlur}
							placeholder="1"
						/>
						<p className="text-xs text-muted-foreground">
							Usado para calcular envío externo (g × precio por peso del proveedor).
						</p>
						{field.state.meta.errors.map((error) => (
							<p key={error} className="text-xs text-destructive">
								{error}
							</p>
						))}
					</div>
				)}
			</form.Field>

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
					Arrastra imágenes o haz clic para seleccionarlas (máx. 4MB c/u). Se suben al guardar.
				</p>
				<div
					className={`grid grid-cols-3 gap-2 sm:grid-cols-4 ${isDragging ? "rounded-md border-2 border-dashed border-ring bg-muted/40 p-2" : ""}`}
					onDragOver={(e) => {
						e.preventDefault()
						setIsDragging(true)
					}}
					onDragLeave={() => setIsDragging(false)}
					onDrop={(e) => {
						e.preventDefault()
						setIsDragging(false)
						if (e.dataTransfer.files.length > 0) addFiles(e.dataTransfer.files)
					}}
				>
					{imagenes.map((img, index) => (
						<div
							key={`${img.id ?? "new"}-${index}`}
							className="group relative aspect-square overflow-hidden rounded-md border bg-muted/30"
						>
							<img
								src={img.preview ?? img.valor}
								alt={`Imagen ${index + 1}`}
								className="h-full w-full object-cover"
							/>
							{img.file && (
								<span className="absolute left-1 top-1 rounded bg-black/60 px-1 text-[10px] text-white">
									nueva
								</span>
							)}
							<Button
								type="button"
								variant="destructive"
								size="icon-xs"
								className="absolute right-1 top-1"
								onClick={() => removeImage(index)}
							>
								<IconTrash />
							</Button>
						</div>
					))}
					<button
						type="button"
						onClick={() => fileInputRef.current?.click()}
						className="flex aspect-square flex-col items-center justify-center gap-1 rounded-md border border-dashed text-muted-foreground transition-colors hover:bg-muted/40"
					>
						<IconPhoto className="h-5 w-5" />
						<span className="text-xs">Agregar</span>
					</button>
				</div>
				<input
					ref={fileInputRef}
					type="file"
					multiple
					accept={ACCEPTED_MIMES}
					hidden
					onChange={(e) => {
						if (e.target.files && e.target.files.length > 0) {
							addFiles(e.target.files)
						}
						e.target.value = ""
					}}
				/>
				<Button
					type="button"
					variant="outline"
					size="sm"
					onClick={() => fileInputRef.current?.click()}
					className="self-start"
				>
					<IconUpload />
					Agregar imágenes
				</Button>
			</div>

			{/* ---- Opciones (build-your-own) ---- */}
			<div className="flex flex-col gap-3 rounded-md border p-3">
				<div className="flex items-center justify-between">
					<div>
						<Label>Opciones del producto</Label>
						<p className="text-xs text-muted-foreground">
							El cliente elige un valor de cada opción requerida. El precio final suma los extras.
						</p>
					</div>
					<Button type="button" variant="outline" size="sm" onClick={addOpcion}>
						<IconPlus />
						Agregar opción
					</Button>
				</div>

				{opciones.length === 0 && (
					<p className="text-xs text-destructive">
						El producto debe tener al menos una opción (ej. Color, Peso, Plate).
					</p>
				)}

				{opciones.map((op, opIndex) => (
					<form.Subscribe key={`${opIndex}-${op.nombre || 'sin-nombre'}`} selector={(state) => state.values.tipoProducto}>
						{(tipoProducto) => (
							<div className="flex flex-col gap-2 rounded-md border bg-muted/20 p-2">
								<div className="flex items-center gap-2">
									<Input
										value={op.nombre}
										onChange={(e) => updateOpcion(opIndex, { nombre: e.target.value })}
										placeholder={`Opción ${opIndex + 1} (ej. Color)`}
										className="flex-1 h-7"
									/>
									<label className="flex items-center gap-1 text-xs">
										<input
											type="checkbox"
											checked={op.required}
											onChange={(e) => updateOpcion(opIndex, { required: e.target.checked })}
											className="h-3.5 w-3.5 rounded border-input"
										/>
										Requerida
									</label>
									<Button
										type="button"
										variant="destructive"
										size="icon-xs"
										onClick={() => removeOpcion(opIndex)}
									>
										<IconTrash />
									</Button>
								</div>

								<div className="flex flex-col gap-1.5 pl-2">
									{op.valores.map((v, valIndex) => (
										<div key={`${valIndex}-valor`} className="flex gap-2 items-center">
											<Input
												value={v.valor}
												onChange={(e) => updateValor(opIndex, valIndex, { valor: e.target.value })}
												placeholder={`Valor (ej. Azul)`}
												className="flex-1 h-7"
											/>
											<div className="flex items-center gap-1">
												<span className="text-xs text-muted-foreground">+S/</span>
												<Input
													type="number"
													step="0.01"
													min="0"
													value={v.precioExtra}
													onChange={(e) => updateValor(opIndex, valIndex, { precioExtra: e.target.value })}
													className="h-7 w-20"
												/>
											</div>
											{tipoProducto === 2 && (
												<div className="flex items-center gap-1">
													<span className="text-xs text-muted-foreground">Stock</span>
													<Input
														type="number"
														step="1"
														min="0"
														value={v.cantidad}
														onChange={(e) => updateValor(opIndex, valIndex, { cantidad: e.target.value })}
														className="h-7 w-16"
													/>
												</div>
											)}
											<Button
												type="button"
												variant="destructive"
												size="icon-xs"
												onClick={() => removeValor(opIndex, valIndex)}
											>
												<IconTrash />
											</Button>
										</div>
									))}
									<Button
										type="button"
										variant="ghost"
										size="xs"
										onClick={() => addValor(opIndex)}
										className="self-start"
									>
										<IconPlus />
										Agregar valor
									</Button>
								</div>
							</div>
						)}
					</form.Subscribe>
				))}
			</div>

			<div className="flex justify-end gap-2">
				<Button type="button" variant="outline" onClick={onCancel}>
					Cancelar
				</Button>
				<Button type="submit" disabled={isPending || isUploading}>
					{isUploading
						? "Subiendo imágenes..."
						: isPending
							? "Guardando..."
							: isEditing
								? "Actualizar"
								: "Crear"}
				</Button>
			</div>
		</form>
	)
}
