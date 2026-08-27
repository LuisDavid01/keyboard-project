import { useState, useRef, useEffect } from 'react'
import { useCart } from '#/context/cart-context'
import './style.css'
import { Link } from '@tanstack/react-router'

export function Header() {
	const { items, itemCount, total } = useCart()
	const [cartOpen, setCartOpen] = useState(false)
	const dropdownRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		function handleClickOutside(e: MouseEvent) {
			if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
				setCartOpen(false)
			}
		}
		if (cartOpen) {
			document.addEventListener('mousedown', handleClickOutside)
		}
		return () => document.removeEventListener('mousedown', handleClickOutside)
	}, [cartOpen])

	return (
		<header className="header">
			<div className="header-inner">
				<Link to="/" className="logo">The keyboard vault</Link>

				<nav className="nav-desktop">
					<Link to="/teclados" className="nav-link">Teclados</Link>
					<Link to="/keycaps" className="nav-link">Teclas</Link>
					<Link to="/switches" className="nav-link">Switches</Link>
					<Link to="/accesorios" className="nav-link">Accesorios</Link>
				</nav>

				<div className="header-actions">
					<div className="relative" ref={dropdownRef}>
						<button
							className="cart-btn"
							onClick={() => setCartOpen(!cartOpen)}
							aria-label="Carrito"
						>
							<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
								<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
								<path d="M3 6h18" />
								<path d="M16 10a4 4 0 0 1-8 0" />
							</svg>
							{itemCount > 0 && (
								<span className="cart-badge">{itemCount}</span>
							)}
						</button>

						{cartOpen && (
							<div className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-border bg-popover text-popover-foreground shadow-xl z-50">
								<div className="p-4 border-b border-border">
									<h3 className="font-semibold text-sm">Tu carrito</h3>
								</div>

								{items.length === 0 ? (
									<div className="p-6 text-center text-muted-foreground text-sm">
										Tu carrito esta vacio
									</div>
								) : (
									<>
										<div className="max-h-64 overflow-y-auto">
											{items.map((item) => (
												<div key={item.id} className="flex items-center gap-3 p-4 border-b border-border last:border-0">
													<div
														className="w-12 h-12 rounded-md shrink-0"
														style={{ background: item.image }}
													/>
													<div className="flex-1 min-w-0">
														<p className="text-sm font-medium truncate">{item.name}</p>
														<p className="text-xs text-muted-foreground">
															x{item.quantity} &middot; ${item.price.toFixed(2)}
														</p>
													</div>
												</div>
											))}
										</div>

										<div className="p-4 border-t border-border">
											<div className="flex justify-between text-sm font-semibold mb-3">
												<span>Total</span>
												<span>${total.toFixed(2)}</span>
											</div>
											<Link
												to="/cart"
												onClick={() => setCartOpen(false)}
												className="block w-full bg-primary text-primary-foreground rounded-md py-2 text-sm font-medium hover:opacity-90 transition-opacity text-center"
											>
												Ir al carrito
											</Link>
										</div>
									</>
								)}
							</div>
						)}
					</div>

					<button className="hamburger" id="menu-toggle" aria-label="Menu">
						<span></span>
						<span></span>
						<span></span>
					</button>
				</div>
			</div>
		</header>
	)
}
