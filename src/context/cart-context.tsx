import { createContext, useContext, useReducer, useEffect } from 'react'
import type { ReactNode } from 'react'
import { toast } from 'sonner'

export interface CartSelectionItem {
	opcionId: number
	valorId: number
}

export interface CartItem {
	id: string
	productoId: number
	name: string
	price: number
	image: string
	status: string
	tipoProducto: number
	seleccion: CartSelectionItem[]
	opcionesDetalle: string
	pesoEstimado: number
	// límite de stock de la selección: mín(cantidades no-null de los valores); null = ilimitado
	maxCantidad: number | null
	quantity: number
}

export type CartItemInput = Omit<CartItem, 'quantity'>

interface CartState {
	items: CartItem[]
}

type CartAction =
	| { type: 'ADD_ITEM'; payload: CartItemInput; quantity: number }
	| { type: 'REMOVE_ITEM'; id: string }
	| { type: 'UPDATE_QUANTITY'; id: string; quantity: number }
	| { type: 'CLEAR_CART' }

interface CartContextValue extends CartState {
	itemCount: number
	subtotal: number
	total: number
	addItem: (item: CartItemInput, quantity?: number) => void
	removeItem: (id: string) => void
	updateQuantity: (id: string, quantity: number) => void
	clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

const CART_STORAGE_KEY = 'ckb-cart'

function loadCart(): CartState {
	if (typeof window === 'undefined') return { items: [] }
	try {
		const raw = localStorage.getItem(CART_STORAGE_KEY)
		if (!raw) return { items: [] }
		const parsed = JSON.parse(raw) as CartState
		if (Array.isArray(parsed.items)) {
			// invalidar carrito viejo sin pesoEstimado (requerido int >=1)
			const hasInvalid = parsed.items.some(
				(it: any) =>
					it.pesoEstimado == null ||
					!Number.isInteger(Number(it.pesoEstimado)) ||
					Number(it.pesoEstimado) < 1,
			)
			if (hasInvalid) {
				try {
					localStorage.removeItem(CART_STORAGE_KEY)
				} catch {}
				return { items: [] }
			}
			// normalizar campos numéricos si vienen como string
			const normalized = parsed.items.map((it) => ({
				...it,
				productoId: Number(it.productoId),
				price: Number(it.price),
				tipoProducto: Number(it.tipoProducto),
				pesoEstimado: Number((it as any).pesoEstimado),
				maxCantidad: it.maxCantidad != null ? Number(it.maxCantidad) : null,
				quantity: Number(it.quantity),
				seleccion: it.seleccion.map((s) => ({
					opcionId: Number(s.opcionId),
					valorId: Number(s.valorId),
				})),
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

function clampQty(item: CartItemInput | CartItem, quantity: number): number {
	if (item.maxCantidad != null) {
		return Math.max(1, Math.min(quantity, item.maxCantidad))
	}
	return Math.max(1, quantity)
}

function cartReducer(state: CartState, action: CartAction): CartState {
	switch (action.type) {
		case 'ADD_ITEM': {
			const payload = action.payload
			const existing = state.items.find((item) => item.id === payload.id)
			if (existing) {
				const desired = existing.quantity + action.quantity
				const finalQty = clampQty(existing, desired)
				if (finalQty < desired) {
					toast.error(`Stock insuficiente. Máximo ${finalQty} unidades de esta selección`)
				}
				return {
					...state,
					items: state.items.map((item) =>
						item.id === payload.id ? { ...existing, quantity: finalQty } : item,
					),
				}
			}
			const finalQty = clampQty(payload, action.quantity)
			if (finalQty < action.quantity) {
				toast.error(`Stock insuficiente. Máximo ${finalQty} unidades de esta selección`)
			}
			return {
				...state,
				items: [...state.items, { ...payload, quantity: finalQty }],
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
					item.id === action.id ? { ...item, quantity: clampQty(item, action.quantity) } : item,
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

	const addItem = (item: CartItemInput, quantity = 1) => {
		const existing = state.items.find((i) => i.id === item.id)
		if (
			item.maxCantidad != null &&
			(existing?.quantity ?? 0) + quantity > item.maxCantidad
		) {
			const disponibles = item.maxCantidad - (existing?.quantity ?? 0)
			if (disponibles <= 0) {
				toast.error(`Stock insuficiente de esta selección`)
				return
			}
			toast.error(`Stock insuficiente. Solo se pueden agregar ${disponibles} más`)
			dispatch({ type: 'ADD_ITEM', payload: item, quantity: disponibles })
			return
		}
		dispatch({ type: 'ADD_ITEM', payload: item, quantity })
	}

	const removeItem = (id: string) => {
		dispatch({ type: 'REMOVE_ITEM', id })
	}

	const updateQuantity = (id: string, quantity: number) => {
		const item = state.items.find((i) => i.id === id)
		if (item && item.maxCantidad != null && quantity > item.maxCantidad) {
			toast.error(`Stock insuficiente. Máximo ${item.maxCantidad} unidades`)
			dispatch({ type: 'UPDATE_QUANTITY', id, quantity: item.maxCantidad })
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
	const total = subtotal

	return (
		<CartContext.Provider
			value={{
				...state,
				itemCount,
				subtotal,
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
