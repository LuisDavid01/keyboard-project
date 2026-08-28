import { useState, useRef, useEffect } from 'react'
import { useCart } from '#/context/cart-context'
import './style.css'
import { Link } from '@tanstack/react-router'
import {
	Sheet,
	SheetContent,
	SheetHeader,
	SheetTitle,
	SheetTrigger,
} from '#/components/ui/sheet'

const NAV_LINKS = [
	{ to: '/teclados', label: 'Teclados' },
	{ to: '/keycaps', label: 'Teclas' },
	{ to: '/switches', label: 'Switches' },
	{ to: '/accesorios', label: 'Accesorios' },
] as const

export function Header() {
	const { items, itemCount, total } = useCart()
	const [cartOpen, setCartOpen] = useState(false)
	const [menuOpen, setMenuOpen] = useState(false)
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

	// Exclusión mutua + Escape para carrito y auto-cierre en desktop
	useEffect(() => {
		function handleEscape(e: KeyboardEvent) {
			if (e.key === 'Escape') {
				setCartOpen(false)
				setMenuOpen(false)
			}
		}
		document.addEventListener('keydown', handleEscape)
		return () => document.removeEventListener('keydown', handleEscape)
	}, [])

	function handleCartToggle() {
		setCartOpen((prev) => {
			const next = !prev
			if (next) setMenuOpen(false)
			return next
		})
	}

	function handleMenuOpenChange(open: boolean) {
		setMenuOpen(open)
		if (open) setCartOpen(false)
	}

	return (
		<header className="header">
			<div className="header-inner">
				<Link to="/" className="logo">The keyboard vault</Link>

				<nav className="nav-desktop hidden md:flex">
					<Link to="/teclados" className="nav-link">Teclados</Link>
					<Link to="/keycaps" className="nav-link">Teclas</Link>
					<Link to="/switches" className="nav-link">Switches</Link>
					<Link to="/accesorios" className="nav-link">Accesorios</Link>
				</nav>

				<div className="header-actions">
					<div className="relative" ref={dropdownRef}>
						<button
							className="cart-btn"
							onClick={handleCartToggle}
							aria-label={cartOpen ? 'Cerrar carrito' : 'Abrir carrito'}
							aria-expanded={cartOpen}
							aria-haspopup="dialog"
						>
							<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
								<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
								<path d="M3 6h18" />
								<path d="M16 10a4 4 0 0 1-8 0" />
							</svg>
							{itemCount > 0 && (
								<span className="cart-badge" aria-hidden="true">{itemCount}</span>
							)}
						</button>

						{cartOpen && (
							<div className="fixed sm:absolute right-2 sm:right-0 top-[4rem] sm:top-full mt-2 w-[calc(100vw-1rem)] sm:w-80 max-w-80 rounded-lg border border-border bg-popover text-popover-foreground shadow-xl z-50 max-h-[70vh] flex flex-col">
								<div className="p-4 border-b border-border shrink-0">
									<h3 className="font-semibold text-sm">Tu carrito</h3>
								</div>

								{items.length === 0 ? (
									<div className="p-6 text-center text-muted-foreground text-sm">
										Tu carrito esta vacio
									</div>
								) : (
									<>
										<div className="flex-1 overflow-y-auto max-h-64">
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

										<div className="p-4 border-t border-border shrink-0">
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

					<Sheet open={menuOpen} onOpenChange={handleMenuOpenChange}>
						<SheetTrigger asChild>
							<button
								className={`hamburger flex md:hidden ${menuOpen ? 'active' : ''}`}
								id="menu-toggle"
								aria-label={menuOpen ? 'Cerrar menu' : 'Abrir menu'}
								aria-expanded={menuOpen}
								aria-controls="mobile-menu"
							>
								<span aria-hidden="true"></span>
								<span aria-hidden="true"></span>
								<span aria-hidden="true"></span>
							</button>
						</SheetTrigger>
						<SheetContent
							side="left"
							className="w-[280px] sm:w-[320px] p-0 gap-0"
							aria-describedby={undefined}
						>
							<SheetHeader className="p-6 pb-4 border-b border-border text-left">
								<SheetTitle className="text-left">The Keyboard Vault</SheetTitle>
							</SheetHeader>
							<nav id="mobile-menu" className="flex flex-col p-4 gap-1" aria-label="Navegacion movil">
								{NAV_LINKS.map((link) => (
									<Link
										key={link.to}
										to={link.to}
										onClick={() => setMenuOpen(false)}
										className="mobile-nav-link"
									>
										{link.label}
									</Link>
								))}
							</nav>
						</SheetContent>
					</Sheet>
				</div>
			</div>
		</header>
	)
}
