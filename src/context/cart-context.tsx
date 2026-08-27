import { createContext, useContext, useReducer, useEffect } from 'react'
import type { ReactNode } from 'react'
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
		if (Array.isArray(parsed.items)) return parsed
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

function cartReducer(state: CartState, action: CartAction): CartState {
	switch (action.type) {
		case 'ADD_ITEM': {
			const existing = state.items.find(
				(item) => item.id === action.payload.id,
			)
			if (existing) {
				return {
					...state,
					items: state.items.map((item) =>
						item.id === action.payload.id
							? { ...item, quantity: item.quantity + action.quantity }
							: item,
					),
				}
			}
			return {
				...state,
				items: [...state.items, { ...action.payload, quantity: action.quantity }],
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
			return {
				...state,
				items: state.items.map((item) =>
					item.id === action.id
						? { ...item, quantity: action.quantity }
						: item,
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
		dispatch({ type: 'ADD_ITEM', payload: product, quantity })
	}

	const removeItem = (id: string) => {
		dispatch({ type: 'REMOVE_ITEM', id })
	}

	const updateQuantity = (id: string, quantity: number) => {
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
