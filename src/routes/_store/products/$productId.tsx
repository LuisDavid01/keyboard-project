import { useState, useEffect, useMemo } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useProductoById } from "#/hooks/use-productos"
import { useCart } from "#/context/cart-context"
import type { CartSelectionItem } from "#/context/cart-context"
import { ProductCarousel } from "#/components/product-carousel"
import { QuantitySelector } from "#/components/quantity-selector"
import { Button } from "#/components/ui/button"
import { IconShoppingCartPlus } from "@tabler/icons-react"
import { toast } from "sonner"
import type { ProductoOpcionValor } from "#/types/product"

export const Route = createFileRoute("/_store/products/$productId")({
	component: ProductDetailPage,
})

function ProductDetailPage() {
	const { productId } = Route.useParams()
	const { data: product, isLoading, isError } = useProductoById(Number(productId))
	const { addItem, items } = useCart()
	const [quantity, setQuantity] = useState(1)
	// selección build-your-own: opcionId -> valorId
	const [seleccion, setSeleccion] = useState<Record<number, number | undefined>>({})

	// Reset quantity and selection when product changes
	useEffect(() => {
		setQuantity(1)
		setSeleccion({})
	}, [productId])

	const opciones = useMemo(() => product?.opciones ?? [], [product])

	const valoresSeleccionados = useMemo(() => {
		const map = new Map<number, ProductoOpcionValor>()
		for (const op of opciones) {
			const valorId = seleccion[op.id]
			if (valorId == null) continue
			const valor = op.valores.find((v) => v.id === valorId)
			if (valor) map.set(op.id, valor)
		}
		return map
	}, [opciones, seleccion])

	const precioActual = useMemo(() => {
		if (!product) return 0
		const base = Number(product.precio)
		const extras = [...valoresSeleccionados.values()].reduce(
			(sum, v) => sum + Number(v.precioExtra),
			0,
		)
		return Math.round((base + extras) * 100) / 100
	}, [product, valoresSeleccionados])

	// límite de stock de la selección: mín de cantidades no-null de los valores elegidos
	const maxCantidad = useMemo(() => {
		const limites = [...valoresSeleccionados.values()]
			.filter((v) => v.cantidad != null)
			.map((v) => v.cantidad as number)
		if (!limites.length) return null
		return Math.min(...limites)
	}, [valoresSeleccionados])

	const sinStockEnSeleccion = useMemo(
		() =>
			[...valoresSeleccionados.values()].some(
				(v) => v.cantidad != null && v.cantidad <= 0,
			),
		[valoresSeleccionados],
	)

	const faltanRequeridas = useMemo(
		() => opciones.some((op) => op.required && seleccion[op.id] == null),
		[opciones, seleccion],
	)

	if (isLoading) {
		return (
			<div className="mx-auto max-w-6xl px-4 py-10">
				<div className="grid grid-cols-1 gap-10 md:grid-cols-2">
					<div className="flex flex-col gap-4">
						<div className="aspect-square animate-pulse rounded-lg bg-muted" />
						<div className="h-16 w-full animate-pulse rounded bg-muted" />
					</div>
					<div className="flex flex-col gap-4 pt-4">
						<div className="h-8 w-3/4 animate-pulse rounded bg-muted" />
						<div className="h-6 w-1/4 animate-pulse rounded bg-muted" />
						<div className="h-10 w-48 animate-pulse rounded bg-muted" />
					</div>
				</div>
			</div>
		)
	}

	if (isError || !product) {
		return (
			<div className="mx-auto max-w-6xl px-4 py-10 text-center">
				<h2 className="text-xl font-semibold">Producto no encontrado</h2>
				<p className="mt-2 text-muted-foreground">
					El producto que buscas no existe o fue removido.
				</p>
			</div>
		)
	}

	// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- imagenes is optional in the type
	const images = product.imagenes ?? []

	const isSinStock = product.tipoProducto === 4
	const isDisponible = product.tipoProducto === 2
	const puedeAgregar = !isSinStock && !faltanRequeridas && !sinStockEnSeleccion

	const valorIds = [...valoresSeleccionados.values()].map((v) => v.id).sort((a, b) => a - b)
	const cartKey = `${product.id}:${valorIds.join("-")}`
	const existingQty = items.find((i) => i.id === cartKey)?.quantity ?? 0
	const remainingStock =
		maxCantidad != null ? Math.max(0, maxCantidad - existingQty) : null

	const detalleSeleccion = opciones
		.map((op) => {
			const v = valoresSeleccionados.get(op.id)
			return v ? `${op.nombre}: ${v.valor}` : null
		})
		.filter(Boolean)
		.join(" · ")

	const handleAddToCart = () => {
		if (isSinStock) {
			toast.error("Producto sin stock no se puede agregar")
			return
		}
		if (faltanRequeridas) {
			toast.error("Elige las opciones requeridas para agregar al carrito")
			return
		}
		if (isDisponible && maxCantidad != null) {
			if (maxCantidad === 0) {
				toast.error("Selección sin stock")
				return
			}
			if (quantity > (remainingStock ?? maxCantidad)) {
				toast.error(
					`Stock insuficiente. Quedan ${remainingStock} unidades (ya tienes ${existingQty} en carrito)`,
				)
				return
			}
		}
		const seleccionItems: CartSelectionItem[] = [...valoresSeleccionados.values()].map((v) => {
			const op = opciones.find((o) => o.valores.some((val) => val.id === v.id))!
			return { opcionId: op.id, valorId: v.id }
		})
		addItem(
			{
				id: cartKey,
				productoId: product.id,
				name: product.nombre,
				price: precioActual,
				image: images[0]?.imagen ?? "",
				status: product.categoriaNombre,
				tipoProducto: product.tipoProducto,
				seleccion: seleccionItems,
				opcionesDetalle: detalleSeleccion,
				pesoEstimado: Number(product.pesoEstimado),
				maxCantidad: isDisponible ? maxCantidad : null,
			},
			quantity,
		)
		toast.success("Producto agregado al carrito")
	}

	return (
		<div className="mx-auto max-w-6xl px-4 py-10">
			<div className="grid grid-cols-1 gap-10 md:grid-cols-2">
				<div className="flex flex-col gap-4">
					<ProductCarousel images={images} productName={product.nombre} />
					{product.descripcion && (
						<p className="text-muted-foreground">{product.descripcion}</p>
					)}
				</div>

				<div className="flex flex-col gap-4 pt-4">
					<h1 className="text-2xl font-bold">{product.nombre}</h1>
					<p className="text-2xl font-semibold">
						crc {precioActual.toFixed(2)}
					</p>
					<span className="text-sm text-muted-foreground">
						Categoría: {product.categoriaNombre}
					</span>

					{/* Configurador de opciones (build-your-own) */}
					{opciones.length > 0 && (
						<div className="flex flex-col gap-3">
							{opciones.map((op) => {
								const activos = op.valores.filter((v) => v.activo)
								return (
									<div key={op.id} className="flex flex-col gap-1.5">
										<label className="text-sm font-medium">
											{op.nombre}
											{op.required && <span className="text-destructive"> *</span>}
											{!op.required && (
												<span className="ml-1 text-xs font-normal text-muted-foreground">
													(opcional)
												</span>
											)}
										</label>
										<select
											value={seleccion[op.id] ?? ""}
											onChange={(e) => {
												const val = e.target.value
												setSeleccion((prev) => ({
													...prev,
													[op.id]: val === "" ? undefined : Number(val),
												}))
											}}
											className="h-8 w-full max-w-xs rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30"
										>
											<option value="">
												{op.required ? "Elegir..." : "Sin esta opción"}
											</option>
											{activos.map((v) => {
												const extra = Number(v.precioExtra)
												const agotado = v.cantidad != null && v.cantidad <= 0
												const extraLabel = extra > 0 ? ` (+crc ${extra.toFixed(2)})` : ""
												return (
													<option
														key={v.id}
														value={v.id}
														disabled={agotado}
													>
														{`${v.valor}${extraLabel}${agotado ? " — Agotado" : ""}`}
													</option>
												)
											})}
										</select>
									</div>
								)
							})}
							{faltanRequeridas && (
								<p className="text-xs text-destructive">
									Debes elegir un valor de cada opción requerida (*) para agregar al carrito.
								</p>
							)}
						</div>
					)}

					{isDisponible && maxCantidad != null && maxCantidad > 0 && (
						<span className="text-sm font-medium">
							Stock: {maxCantidad} unidades{existingQty > 0 ? ` (${remainingStock} disponibles)` : ""}
						</span>
					)}
					{isSinStock && (
						<span className="text-sm font-medium text-destructive">Sin stock</span>
					)}
					{sinStockEnSeleccion && (
						<span className="text-sm font-medium text-destructive">
							La selección elegida está agotada
						</span>
					)}
					<div className="mt-2 flex items-center gap-4">
						<QuantitySelector
							value={quantity}
							onChange={setQuantity}
							min={1}
							max={isDisponible && maxCantidad != null ? (remainingStock ?? maxCantidad) : 99}
						/>
						<Button onClick={handleAddToCart} size="lg" disabled={!puedeAgregar}>
							<IconShoppingCartPlus className="mr-2 size-5" />
							{isSinStock
								? "Sin stock"
								: faltanRequeridas
									? "Elige las opciones"
									: sinStockEnSeleccion
										? "Agotado"
										: "Agregar al carrito"}
						</Button>
					</div>
				</div>
			</div>
		</div>
	)
}
