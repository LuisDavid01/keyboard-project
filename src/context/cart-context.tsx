import { createContext, useContext, useReducer, useEffect } from 'react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'
import type { Product } from '#/types/product'

export interface CartItem extends Product {
	quantity: number
}

interface CartState {
	items: CartItem[]
}

type CartAction =
	| { type: 'ADD_ITEM'; payload: Product; quantity: number }
	| { type: 'REMOVE_ITEM'; id: string }
	| { type: 'UPDATE_QUANTITY'; id: string; quantity: number }
	| { type: 'CLEAR_CART' }

interface CartContextValue extends CartState {
	itemCount: number
	subtotal: number
	iva: number
	total: number
	addItem: (product: Product, quantity?: number) => void
	removeItem: (id: string) => void
	updateQuantity: (id: string, quantity: number) => void
	clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

const CART_STORAGE_KEY = 'ckb-cart'
const IVA_RATE = 0.13

function loadCart(): CartState {
	if (typeof window === 'undefined') return { items: [] }
	try {
		const raw = localStorage.getItem(CART_STORAGE_KEY)
		if (!raw) return { items: [] }
		const parsed = JSON.parse(raw) as CartState
		if (Array.isArray(parsed.items)) {
			// normalizar cantidad/tipoProducto a number si vienen como string
			const normalized = parsed.items.map((it) => ({
				...it,
				cantidad: it.cantidad != null ? Number(it.cantidad) : it.cantidad,
				tipoProducto: it.tipoProducto != null ? Number(it.tipoProducto) : it.tipoProducto,
			})) as CartItem[]
			return { items: normalized }
		}
		return { items: [] }
	} catch {
		return { items: [] }
	}
}

function saveCart(state: CartState) {
	if (typeof window === 'undefined') return
	try {
		localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state))
	} catch {
		// silently fail
	}
}

function getStockLimit(item: Product): number | null {
	if (Number(item.tipoProducto) === 2 && item.cantidad != null) {
		const n = Number(item.cantidad)
		return isNaN(n) ? null : n
	}
	return null
}

function cartReducer(state: CartState, action: CartAction): CartState {
	switch (action.type) {
		case 'ADD_ITEM': {
			const limit = getStockLimit(action.payload)
			const existing = state.items.find((item) => item.id === action.payload.id)
			if (existing) {
				const existingLimit = getStockLimit(existing) ?? limit
				const desired = existing.quantity + action.quantity
				const finalQty = existingLimit != null ? Math.min(desired, existingLimit) : desired
				return {
					...state,
					items: state.items.map((item) =>
						item.id === action.payload.id
							? { ...item, quantity: finalQty, cantidad: existing.cantidad ?? action.payload.cantidad, tipoProducto: existing.tipoProducto ?? action.payload.tipoProducto }
							: item,
					),
				}
			}
			const finalQty = limit != null ? Math.min(action.quantity, limit) : action.quantity
			return {
				...state,
				items: [...state.items, { ...action.payload, quantity: finalQty }],
			}
		}
		case 'REMOVE_ITEM':
			return {
				...state,
				items: state.items.filter((item) => item.id !== action.id),
			}
		case 'UPDATE_QUANTITY': {
			if (action.quantity <= 0) {
				return {
					...state,
					items: state.items.filter((item) => item.id !== action.id),
				}
			}
			const target = state.items.find((item) => item.id === action.id)
			const limit = target ? getStockLimit(target) : null
			const finalQty = limit != null ? Math.min(action.quantity, limit) : action.quantity
			return {
				...state,
				items: state.items.map((item) =>
					item.id === action.id ? { ...item, quantity: finalQty } : item,
				),
			}
		}
		case 'CLEAR_CART':
			return { items: [] }
		default:
			return state
	}
}

export function CartProvider({ children }: { children: ReactNode }) {
	const [state, dispatch] = useReducer(cartReducer, undefined, loadCart)

	useEffect(() => {
		saveCart(state)
	}, [state])

	const addItem = (product: Product, quantity = 1) => {
		const limit = getStockLimit(product)
		if (limit != null) {
			const existing = state.items.find((i) => i.id === product.id)
			const currentQty = existing?.quantity ?? 0
			const desired = currentQty + quantity
			if (desired > limit) {
				if (currentQty >= limit) {
					toast.error(`Stock insuficiente. Quedan ${limit} unidades`)
					return
				}
				const allowed = limit - currentQty
				toast.error(`Stock insuficiente. Solo se pueden agregar ${allowed} más (máx ${limit})`)
				dispatch({ type: 'ADD_ITEM', payload: product, quantity: allowed })
				return
			}
		}
		dispatch({ type: 'ADD_ITEM', payload: product, quantity })
	}

	const removeItem = (id: string) => {
		dispatch({ type: 'REMOVE_ITEM', id })
	}

	const updateQuantity = (id: string, quantity: number) => {
		const item = state.items.find((i) => i.id === id)
		const limit = item ? getStockLimit(item) : null
		if (limit != null && quantity > limit) {
			toast.error(`Stock insuficiente. Máximo ${limit} unidades`)
			dispatch({ type: 'UPDATE_QUANTITY', id, quantity: limit })
			return
		}
		dispatch({ type: 'UPDATE_QUANTITY', id, quantity })
	}

	const clearCart = () => {
		dispatch({ type: 'CLEAR_CART' })
	}

	const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
	const subtotal = state.items.reduce(
		(sum, item) => sum + item.price * item.quantity,
		0,
	)
	const iva = subtotal * IVA_RATE
	const total = subtotal + iva

	return (
		<CartContext.Provider
			value={{
				...state,
				itemCount,
				subtotal,
				iva,
				total,
				addItem,
				removeItem,
				updateQuantity,
				clearCart,
			}}
		>
			{children}
		</CartContext.Provider>
	)
}

export function useCart() {
	const ctx = useContext(CartContext)
	if (!ctx) {
		throw new Error('useCart must be used within a CartProvider')
	}
	return ctx
}
