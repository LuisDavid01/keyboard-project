import { Link } from '@tanstack/react-router'

interface Product {
	id: number
	nombre: string
	precio: string
	precioMin: string
	precioMax: string
	imagen: string | null
}

interface ProductGridProps {
	products: Product[]
	isLoading: boolean
}

function ProductCardSkeleton() {
	return (
		<div className="product-card">
			<div className="product-image product-image--loading" />
			<div className="product-info">
				<div className="product-name-skeleton" />
				<div className="product-price-skeleton" />
			</div>
		</div>
	)
}

export function ProductGrid({ products, isLoading }: ProductGridProps) {
	if (isLoading) {
		return (
			<div className="products-grid">
				{Array.from({ length: 6 }).map((_, i) => (
					<ProductCardSkeleton key={i} />
				))}
			</div>
		)
	}

	if (products.length === 0) {
		return (
			<div className="py-16 text-center text-muted-foreground">
				No se encontraron productos.
			</div>
		)
	}

	return (
		<div className="products-grid">
			{products.map((product) => (
				<Link
					key={product.id}
					to="/products/$productId"
					params={{ productId: String(product.id) }}
					className="product-card"
				>
					<div className="product-link">
						<div className="product-image">
							{product.imagen ? (
								<img
									src={product.imagen}
									alt={product.nombre}
									className="product-image-img"
								/>
							) : (
								<div className="product-image-placeholder" />
							)}
						</div>
						<div className="product-info">
							<h3 className="product-name">{product.nombre}</h3>
							<span className="product-price">
								{product.precioMin !== product.precioMax
									? `Desde crc ${Number(product.precioMin).toFixed(2)}`
									: `crc ${Number(product.precioMin).toFixed(2)}`}
							</span>
						</div>
					</div>
				</Link>
			))}
		</div>
	)
}
