import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { useProductoById } from "#/hooks/use-productos"
import { useCart } from "#/context/cart-context"
import { ProductCarousel } from "#/components/product-carousel"
import { QuantitySelector } from "#/components/quantity-selector"
import { Button } from "#/components/ui/button"
import { IconShoppingCartPlus } from "@tabler/icons-react"

export const Route = createFileRoute("/_store/products/$productId")({
	component: ProductDetailPage,
})

function ProductDetailPage() {
	const { productId } = Route.useParams()
	const { data: product, isLoading, isError } = useProductoById(Number(productId))
	const { addItem } = useCart()
	const [quantity, setQuantity] = useState(1)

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

	const handleAddToCart = () => {
		addItem(
			{
				id: String(product.id),
				name: product.nombre,
				price: Number(product.precio),
				status: product.categoriaNombre,
				image: images[0]?.imagen ?? "",
				slug: String(product.id),
			},
			quantity,
		)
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
					<div className="mt-2 flex items-center gap-4">
						<QuantitySelector
							value={quantity}
							onChange={setQuantity}
							min={1}
							max={99}
						/>
						<Button onClick={handleAddToCart} size="lg">
							<IconShoppingCartPlus className="mr-2 size-5" />
							Agregar al carrito
						</Button>
					</div>
				</div>
			</div>
		</div>
	)
}
