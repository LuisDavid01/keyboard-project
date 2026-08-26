import type { Product } from '#/types/product'
import './style.css'

const products: Product[] = [
	{
		id: "ckb-phantom-tkl",
		name: "CKB Phantom TKL",
		price: 149,
		status: "In Stock",
		image: "linear-gradient(135deg, #2a2a3a 0%, #1a1a2e 100%)",
		slug: "ckb-phantom-tkl",
	},
	{
		id: "ckb-entry-65",
		name: "CKB Entry 65%",
		price: 89,
		status: "In Stock",
		image: "linear-gradient(135deg, #3a2a2a 0%, #2e1a1a 100%)",
		slug: "ckb-entry-65",
	},
	{
		id: "nicepbt-botanical",
		name: "NicePBT Botanical",
		price: 65,
		status: "In Stock",
		image: "linear-gradient(135deg, #2a3a2a 0%, #1a2e1a 100%)",
		slug: "nicepbt-botanical",
	},
	{
		id: "ckb-linear-switches",
		name: "CKB Linear Switches",
		price: 35,
		status: "In Stock",
		image: "linear-gradient(135deg, #2a2a4a 0%, #1a1a3e 100%)",
		slug: "ckb-linear-switches",
	},
	{
		id: "ckb75-alice",
		name: "CKB75 Alice",
		price: 199,
		status: "Pre-Order",
		image: "linear-gradient(135deg, #4a3a2a 0%, #3e2a1a 100%)",
		slug: "ckb75-alice",
	},
	{
		id: "artisan-keycap-set",
		name: "Artisan Keycap Set",
		price: 45,
		status: "In Stock",
		image: "linear-gradient(135deg, #3a2a3a 0%, #2e1a2e 100%)",
		slug: "artisan-keycap-set",
	},
]

export function Featured() {

	
	return (
		<section className="featured">
			<div className="featured-inner">
				<div className="featured-header">
					<h2 className="featured-title">Productos Destacados</h2>
					<a href="/productos" className="view-all">Ver todos &rarr;</a>
				</div>

				<div className="products-grid">
					{products.map((product) => (
						<div key={product.id} className="product-card">
							<a href={`/productos/${product.slug}`} className="product-link">
								<div className="product-image">
									<span>{product.status}</span>
								</div>
								<div className="product-info">
									<h3 className="product-name">{product.name}</h3>
									<span className="product-price">${product.price.toFixed(2)}</span>
								</div>
							</a>

						</div>
					))}
				</div>
			</div>
		</section>
	)
}
