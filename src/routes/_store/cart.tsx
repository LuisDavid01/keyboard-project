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

	// Sincronizar carrito con stock real (solo Disponible tipo 2) y clamp si excede
	useEffect(() => {
		if (!productos.length || items.length === 0) return
		for (const item of items) {
			const prod = productos.find((p) => String(p.id) === item.id)
			if (!prod) continue
			const serverTipo = Number(prod.tipoProducto)
			const serverCantidad = prod.cantidad != null ? Number(prod.cantidad) : null
			// Si el item en carrito no tiene stock info o desactualizada, corregir clamp
			const storedCantidad = item.cantidad != null ? Number(item.cantidad) : null
			const needsSync = serverTipo === 2 && serverCantidad != null
			if (needsSync) {
				// actualizar cantidad/tipo si desactualizados (usar updateQuantity indirectamente no actualiza metadata, así que solo clamp quantity)
				if (item.quantity > serverCantidad) {
					updateQuantity(item.id, serverCantidad)
				}
				// si storedCantidad difiere de server, actualizar metadata silenciosamente vía addItem hack? 
				// Por ahora, si difiere, forzamos ajuste de metadata manteniendo quantity
				if (storedCantidad !== serverCantidad || Number(item.tipoProducto) !== serverTipo) {
					// mutar item en localStorage para futuras cargas: lo haremos via efecto en cart-context no necesario aquí
					// Sin embargo, asegurar que QuantitySelector max use valor correcto: forzamos update si quantity está al límite
					if (item.cantidad !== serverCantidad || item.tipoProducto !== serverTipo) {
						// Persistir corrección: remover y re-agregar con metadata correcta manteniendo quantity
						const currentQty = item.quantity
						// Evitar loop infinito: solo si realmente difiere y quantity dentro del límite
						if (currentQty <= serverCantidad) {
							// Actualizar directamente el localStorage entry para no re-trigger innecesario
							try {
								const raw = localStorage.getItem('ckb-cart')
								if (raw) {
									const parsed = JSON.parse(raw)
									parsed.items = parsed.items.map((it: typeof item) =>
										it.id === item.id ? { ...it, cantidad: serverCantidad, tipoProducto: serverTipo } : it
									)
									localStorage.setItem('ckb-cart', JSON.stringify(parsed))
								}
							} catch {}
						}
					}
				}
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
					{items.map((item) => (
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
											<p className="text-xs text-muted-foreground mt-0.5">
												{formatCrc(item.price)} c/u
											</p>
											{item.tipoProducto === 2 && item.cantidad != null && (
												<p className="text-xs text-muted-foreground">Stock: {item.cantidad} unidades</p>
											)}
										</div>
										<p className="text-sm font-semibold shrink-0">
											{formatCrc(item.price * item.quantity)}
										</p>
									</div>

									<div className="flex items-center justify-between mt-2">
										{(() => {
											const prod = productos.find((p) => String(p.id) === item.id)
											const serverLimit = prod && Number(prod.tipoProducto) === 2 && prod.cantidad != null ? Number(prod.cantidad) : null
											const storedLimit = Number(item.tipoProducto) === 2 && item.cantidad != null ? Number(item.cantidad) : null
											const max = serverLimit ?? storedLimit ?? 99
											return (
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
											)
										})()}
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
					))}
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
