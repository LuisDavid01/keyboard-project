import { createContext, useContext, useReducer } from 'react'
import type { ReactNode } from 'react'
import type { Product } from '#/types/product'

export interface CartItem extends Product {
	quantity: number
}

interface CartState {
	items: CartItem[]
}

type CartAction = {
	type: 'ADD_ITEM'
	payload: Product
}

interface CartContextValue extends CartState {
	itemCount: number
	total: number
	addItem: (product: Product) => void
}

const CartContext = createContext<CartContextValue | null>(null)

function cartReducer(state: CartState, action: CartAction): CartState {
	const existing = state.items.find(
		(item) => item.id === action.payload.id,
	)
	if (existing) {
		return {
			...state,
			items: state.items.map((item) =>
				item.id === action.payload.id
					? { ...item, quantity: item.quantity + 1 }
					: item,
			),
		}
	}
	return {
		...state,
		items: [...state.items, { ...action.payload, quantity: 1 }],
	}
}

export function CartProvider({ children }: { children: ReactNode }) {
	const [state, dispatch] = useReducer(cartReducer, { items: [] })

	const addItem = (product: Product) => {
		dispatch({ type: 'ADD_ITEM', payload: product })
	}

	const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0)
	const total = state.items.reduce(
		(sum, item) => sum + item.price * item.quantity,
		0,
	)

	return (
		<CartContext.Provider value={{ ...state, itemCount, total, addItem }}>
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
