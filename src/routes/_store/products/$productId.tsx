import { useState, useEffect } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useProductoById } from "#/hooks/use-productos"
import { useCart } from "#/context/cart-context"
import { ProductCarousel } from "#/components/product-carousel"
import { QuantitySelector } from "#/components/quantity-selector"
import { Button } from "#/components/ui/button"
import { IconShoppingCartPlus } from "@tabler/icons-react"
import { toast } from "sonner"

export const Route = createFileRoute("/_store/products/$productId")({
	component: ProductDetailPage,
})

function ProductDetailPage() {
	const { productId } = Route.useParams()
	const { data: product, isLoading, isError } = useProductoById(Number(productId))
	const { addItem, items } = useCart()
	const [quantity, setQuantity] = useState(1)

	// Reset quantity when product changes
	useEffect(() => {
		setQuantity(1)
	}, [productId])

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
	const stock = (product as { cantidad?: number | null }).cantidad ?? null
	const showStock = isDisponible
	const existingQty = items.find((i) => i.id === String(product.id))?.quantity ?? 0
	const remainingStock = isDisponible && stock != null ? Math.max(0, stock - existingQty) : null
	const canAdd = !isSinStock && !(isDisponible && (stock == null || stock === 0 || remainingStock === 0))
	const maxQuantity = isDisponible && stock != null ? (remainingStock != null ? remainingStock : stock) : 99

	const handleAddToCart = () => {
		if (isSinStock) {
			toast.error("Producto sin stock no se puede agregar")
			return
		}
		if (isDisponible && stock != null && remainingStock != null && quantity > remainingStock) {
			toast.error(`Stock insuficiente. Quedan ${remainingStock} unidades (ya tienes ${existingQty} en carrito)`)
			return
		}
		if (isDisponible && stock != null && quantity > stock) {
			toast.error(`Stock insuficiente. Quedan ${stock} unidades`)
			return
		}
		if (isDisponible && stock === 0) {
			toast.error("Producto sin stock")
			return
		}
		addItem(
			{
				id: String(product.id),
				name: product.nombre,
				price: Number(product.precio),
				status: product.categoriaNombre,
				image: images[0]?.imagen ?? "",
				slug: String(product.id),
				cantidad: stock,
				tipoProducto: product.tipoProducto as 1 | 2 | 3 | 4,
			},
			quantity,
		)
		// toast de éxito lo maneja addItem si no hubo clamp; aquí solo si no fue bloqueado por stock
		if (!isDisponible || stock == null || quantity <= (remainingStock ?? stock)) {
			toast.success("Producto agregado al carrito")
		}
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
						crc {Number(product.precio).toFixed(2)}
					</p>
					<span className="text-sm text-muted-foreground">
						Categoría: {product.categoriaNombre}
					</span>
					{showStock && stock != null && (
						<span className="text-sm font-medium">
							Stock: {stock} unidades{existingQty > 0 ? ` (${remainingStock} disponibles)` : ""}
						</span>
					)}
					{isSinStock && (
						<span className="text-sm font-medium text-destructive">Sin stock</span>
					)}
					{(isDisponible && stock === 0) && !isSinStock && (
						<span className="text-sm font-medium text-destructive">Sin stock</span>
					)}
					<div className="mt-2 flex items-center gap-4">
						<QuantitySelector
							value={quantity}
							onChange={setQuantity}
							min={1}
							max={maxQuantity}
						/>
						<Button onClick={handleAddToCart} size="lg" disabled={!canAdd}>
							<IconShoppingCartPlus className="mr-2 size-5" />
							{isSinStock || (isDisponible && stock === 0) ? "Sin stock" : "Agregar al carrito"}
						</Button>
					</div>
				</div>
			</div>
		</div>
	)
}
