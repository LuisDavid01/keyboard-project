import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useCart } from '#/context/cart-context'
import { QuantitySelector } from '#/components/quantity-selector'
import { Card, CardContent } from '#/components/ui/card'
import { Button } from '#/components/ui/button'
import { Separator } from '#/components/ui/separator'
import { IconTrash } from '@tabler/icons-react'
import { useProductos } from '#/hooks/use-productos'

export const Route = createFileRoute('/_store/cart')({
	component: CartPage,
})

function formatCrc(value: number) {
	return `crc ${value.toFixed(2)}`
}

function CartPage() {
	const { items, subtotal, iva, total, updateQuantity, removeItem } = useCart()
	const { data: productos = [] } = useProductos()

	// Sincronizar carrito con stock real por valor seleccionado (solo Disponible tipo 2)
	useEffect(() => {
		if (!productos.length || items.length === 0) return
		for (const item of items) {
			if (Number(item.tipoProducto) !== 2) continue
			const prod = productos.find((p) => Number(p.id) === item.productoId)
			if (!prod?.opciones) continue
			// límite = mín(cantidades no-null de los valores de la selección)
			const valorIds = new Set(item.seleccion.map((s) => s.valorId))
			const limites = prod.opciones
				.flatMap((op) => op.valores)
				.filter((v) => valorIds.has(v.id) && v.cantidad != null)
				.map((v) => v.cantidad as number)
			const serverLimit = limites.length ? Math.min(...limites) : null
			if (serverLimit != null && item.quantity > serverLimit) {
				updateQuantity(item.id, serverLimit)
			}
		}
	}, [productos, items, updateQuantity])

	if (items.length === 0) {
		return (
			<div className="mx-auto max-w-4xl px-4 py-20 text-center">
				<h1 className="text-2xl font-bold mb-2">Tu carrito está vacío</h1>
				<p className="text-muted-foreground mb-6">
					Agrega productos para comenzar tu compra.
				</p>
				<Button asChild>
					<Link to="/">Seguir comprando</Link>
				</Button>
			</div>
		)
	}

	return (
		<div className="mx-auto max-w-6xl px-4 py-10">
			<h1 className="text-2xl font-bold mb-8">Carrito de compras</h1>

			<div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_360px]">
				{/* Items list */}
				<div className="flex flex-col">
					{items.map((item) => {
						const prod = productos.find((p) => Number(p.id) === item.productoId)
						const valorIds = new Set(item.seleccion.map((s) => s.valorId))
						const limites = (prod?.opciones ?? [])
							.flatMap((op) => op.valores)
							.filter((v) => valorIds.has(v.id) && v.cantidad != null)
							.map((v) => v.cantidad as number)
						const max = Number(item.tipoProducto) === 2 && limites.length ? Math.min(...limites) : 99
						return (
						<div key={item.id}>
							<div className="flex gap-4 py-5">
								<div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted">
									{item.image ? (
										<img
											src={item.image}
											alt={item.name}
											className="h-full w-full object-cover"
										/>
									) : (
										<div className="h-full w-full bg-gradient-to-br from-muted-foreground/20 to-muted-foreground/5" />
									)}
								</div>

								<div className="flex flex-1 flex-col justify-between min-w-0">
									<div className="flex items-start justify-between gap-4">
										<div className="min-w-0">
											<p className="text-sm font-medium truncate">{item.name}</p>
											{item.opcionesDetalle && (
												<p className="text-xs text-muted-foreground mt-0.5">
													{item.opcionesDetalle}
												</p>
											)}
											<p className="text-xs text-muted-foreground mt-0.5">
												{formatCrc(item.price)} c/u
											</p>
										</div>
										<p className="text-sm font-semibold shrink-0">
											{formatCrc(item.price * item.quantity)}
										</p>
									</div>

									<div className="flex items-center justify-between mt-2">
										<QuantitySelector
											value={item.quantity}
											onChange={(qty) => {
												// clamp adicional antes de delegar a context
												const clamped = Math.min(qty, max)
												updateQuantity(item.id, clamped)
											}}
											min={1}
											max={max}
										/>
										<button
											type="button"
											onClick={() => removeItem(item.id)}
											className="flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive transition-colors"
										>
											<IconTrash className="size-3.5" />
											Eliminar
										</button>
									</div>
								</div>
							</div>
							<Separator />
						</div>
						)
					})}
				</div>

				{/* Summary */}
				<div className="lg:sticky lg:top-24 lg:self-start">
					<Card>
						<CardContent className="flex flex-col gap-4">
							<div className="flex justify-between text-sm">
								<span className="text-muted-foreground">Subtotal</span>
								<span className="font-medium">{formatCrc(subtotal)}</span>
							</div>
							<div className="flex justify-between text-sm">
								<span className="text-muted-foreground">IVA (13%)</span>
								<span className="font-medium">{formatCrc(iva)}</span>
							</div>
							<Separator />
							<div className="flex justify-between text-base font-semibold">
								<span>Total</span>
								<span>{formatCrc(total)}</span>
							</div>

							<p className="text-xs text-muted-foreground">
								El envío se calcula en el siguiente paso.
							</p>

							<Button className="w-full mt-2" size="lg" asChild>
								<Link to="/checkout">Finalizar compra</Link>
							</Button>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	)
}
