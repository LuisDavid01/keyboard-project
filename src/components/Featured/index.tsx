import { Link } from '@tanstack/react-router'
import { useProductosDestacados } from '#/hooks/use-productos'
import './style.css'

export function Featured() {
	const { data: productos = [], isLoading } = useProductosDestacados()

	if (isLoading) {
		return (
			<section className="featured">
				<div className="featured-inner">
					<div className="featured-header">
						<h2 className="featured-title">Productos Destacados</h2>
					</div>
					<div className="products-grid">
						{Array.from({ length: 3 }).map((_, i) => (
							<div key={i} className="product-card">
								<div className="product-image product-image--loading" />
								<div className="product-info">
									<div className="product-name-skeleton" />
									<div className="product-price-skeleton" />
								</div>
							</div>
						))}
					</div>
				</div>
			</section>
		)
	}

	if (productos.length === 0) {
		return null
	}

	return (
		<section className="featured">
			<div className="featured-inner">
				<div className="featured-header">
					<h2 className="featured-title">Productos Destacados</h2>
				</div>

				<div className="products-grid">
				{productos.map((product) => (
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
			</div>
		</section>
	)
}
