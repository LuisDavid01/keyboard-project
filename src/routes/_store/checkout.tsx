import { createFileRoute, Link, useNavigate } from "@tanstack/react-router"
import { useState, useEffect, useMemo, useCallback } from "react"
import { toast } from "sonner"
import { useCart } from "#/context/cart-context"
import { useCreatePedido } from "#/hooks/use-pedidos"
import { useProveedores } from "#/hooks/use-proveedores"
import { useProductos } from "#/hooks/use-productos"
import { PROVINCIAS, CANTONES_BY_PROVINCIA  } from "#/constants/provincias"
import type {Provincia} from "#/constants/provincias";
import { SinpeSuccessDialog } from "#/components/checkout/sinpe-success-dialog"
import { Turnstile } from "#/components/Turnstile"
import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"
import { Label } from "#/components/ui/label"
import { Card, CardContent } from "#/components/ui/card"
import { Separator } from "#/components/ui/separator"

export const Route = createFileRoute("/_store/checkout")({
	component: CheckoutPage,
})

function formatCrc(value: number) {
	return `CRC ${value.toFixed(2)}`
}

function CheckoutPage() {
	const navigate = useNavigate()
	const { items, subtotal: cartSubtotal, clearCart } = useCart()
	const { data: proveedores = [] } = useProveedores()
	const { data: productosDB = [] } = useProductos()

	const [primerNombre, setPrimerNombre] = useState("")
	const [apellidos, setApellidos] = useState("")
	const [contacto, setContacto] = useState("")
	const [telefono, setTelefono] = useState("")
	const [direccion, setDireccion] = useState("")
	const [provincia, setProvincia] = useState<Provincia>("San Jose")
	const [canton, setCanton] = useState<string>("San Jose")
	const [proveedorId, setProveedorId] = useState<number>(0)

	const [successOpen, setSuccessOpen] = useState(false)
	const [pedidoResult, setPedidoResult] = useState<{ id: string; subtotal: string; costoEnvio?: string; iva?: string; total: string } | null>(null)
	const [turnstileToken, setTurnstileToken] = useState<string | null>(null)

	useEffect(() => {
		const cantones = CANTONES_BY_PROVINCIA[provincia]
		if (!cantones.includes(canton)) {
			setCanton(cantones[0] ?? "")
		}
	}, [provincia, canton])

	// Filtrar proveedores según carrito (misma lógica que backend)
	const has1or3 = useMemo(() => items.some((i) => Number(i.tipoProducto) === 1 || Number(i.tipoProducto) === 3), [items])
	const hasTipo2 = useMemo(() => items.some((i) => Number(i.tipoProducto) === 2), [items])

	const proveedoresFiltrados = useMemo(() => {
		if (items.length === 0) return proveedores
		if (has1or3 && hasTipo2) return [] // mixto no permitido
		if (has1or3) return proveedores.filter((p) => !p.enviaLocal)
		return proveedores.filter((p) => p.enviaLocal)
	}, [proveedores, has1or3, hasTipo2, items.length])

	const isMixto = has1or3 && hasTipo2

	// Auto-seleccionar primer proveedor válido si el actual no es válido
	useEffect(() => {
		if (proveedorId === 0 && proveedoresFiltrados.length > 0) {
			// no auto-seleccionar, dejar que usuario elija
		}
		if (proveedorId !== 0) {
			const stillValid = proveedoresFiltrados.some((p) => p.id === proveedorId)
			if (!stillValid) setProveedorId(0)
		}
	}, [proveedoresFiltrados, proveedorId])

	// Calcular preview de envío y totales (cliente) — usando pesoEstimado del servidor si disponible
	const preview = useMemo(() => {
		if (items.length === 0) return { subtotal: 0, costoEnvio: 0, iva: 0, total: 0, pesoTotal: 0 }
		const prodMap = new Map(productosDB.map((p: any) => [String(p.id), p]))
		let pesoTotal = 0
		for (const item of items) {
			const prod = prodMap.get(item.id)
			// si no hay datos del servidor, asumir pesoEstimado del item si existe, sino 500g fallback
			const peso = prod?.pesoEstimado != null ? Number(prod.pesoEstimado) : 500
			pesoTotal += peso * item.quantity
		}
		const subtotal = cartSubtotal
		let costoEnvio = 0
		const prov = proveedores.find((p) => p.id === proveedorId)
		if (prov) {
			if (prov.enviaLocal) {
				costoEnvio = Number(prov.precioFijo)
			} else {
				costoEnvio = pesoTotal * Number(prov.precioPorPeso)
			}
		}
		const base = subtotal + costoEnvio
		const iva = Math.round(base * 0.13 * 100) / 100
		const total = Math.round(base * 1.13 * 100) / 100
		return { subtotal, costoEnvio, iva, total, pesoTotal }
	}, [items, cartSubtotal, proveedorId, proveedores, productosDB])

	const handleTurnstileVerify = useCallback((t: string) => setTurnstileToken(t), [])
	const handleTurnstileExpire = useCallback(() => setTurnstileToken(null), [])

	const createMutation = useCreatePedido()

	if (items.length === 0 && !successOpen) {
		return (
			<div className="mx-auto max-w-4xl px-4 py-20 text-center">
				<h1 className="text-2xl font-bold mb-2">Tu carrito está vacío</h1>
				<p className="text-muted-foreground mb-6">Agrega productos para finalizar tu compra.</p>
				<Button asChild>
					<Link to="/">Seguir comprando</Link>
				</Button>
			</div>
		)
	}

	const handleSubmit = () => {
		if (isMixto) {
			toast.error("No se puede mezclar productos Group Buy / Pre-orden con Disponibles. Separa en dos pedidos.")
			return
		}
		if (!primerNombre.trim() || !apellidos.trim()) {
			toast.error("Completa primer nombre y apellidos")
			return
		}
		if (!contacto.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto.trim())) {
			toast.error("Ingresa un email válido (ej. correo@ejemplo.com)")
			return
		}
		if (!direccion.trim() || !telefono.trim()) {
			toast.error("Completa dirección y teléfono")
			return
		}
		if (!/^[0-9]{8}$/.test(telefono.replace(/\D/g, ""))) {
			toast.error("Teléfono debe tener 8 dígitos (ej. 88888888)")
			return
		}
		if (!provincia.trim() || !canton.trim()) {
			toast.error("Selecciona provincia y cantón")
			return
		}
		if (!proveedorId) {
			toast.error("Selecciona un proveedor de envío")
			return
		}
		if (proveedoresFiltrados.length === 0) {
			toast.error("No hay proveedores válidos para los productos de tu carrito")
			return
		}
		if (!turnstileToken) {
			toast.error("Esperá la verificación anti-bot")
			return
		}
		createMutation.mutate(
			{
				data: {
					primerNombre: primerNombre.trim(),
					apellidos: apellidos.trim(),
					contacto: contacto.trim().toLowerCase(),
					direccion: direccion.trim(),
					telefono: telefono.replace(/\D/g, ""),
					provincia: provincia.trim(),
					canton: canton.trim(),
					proveedorId,
					productos: items.map((i) => ({
						productoId: i.productoId,
						seleccion: i.seleccion.map((s) => s.valorId),
						cantidad: i.quantity,
					})),
					turnstileToken,
				},
			},
			{
				onSuccess: (res: any) => {
					setPedidoResult(res)
					setSuccessOpen(true)
					clearCart()
					toast.success("¡Pedido creado!")
					setTurnstileToken(null)
					window.turnstile?.reset()
				},
				onError: (err: Error) => {
					toast.error(err.message)
					// token de Turnstile es de un solo uso — resetear para que genere uno nuevo
					setTurnstileToken(null)
					window.turnstile?.reset()
				},
			},
		)
	}

	const handleDialogChange = (open: boolean) => {
		setSuccessOpen(open)
		if (!open && pedidoResult) {
			navigate({ to: "/" })
		}
	}

	return (
		<div className="mx-auto max-w-6xl px-4 py-10">
			<div className="mb-8">
				<h1 className="text-2xl font-bold">Finalizar compra</h1>
				<p className="text-sm text-muted-foreground mt-1">Completa tus datos para crear el pedido. Pago únicamente por SINPE Móvil.</p>
			</div>

			{isMixto && (
				<div className="mb-6 rounded-md border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive">
					Tu carrito mezcla productos <strong>Group Buy / Pre-orden</strong> con <strong>Disponibles</strong>. No se pueden enviar juntos. Vacía el carrito y separa en dos pedidos.
				</div>
			)}

			<div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
				{/* Form */}
				<div className="flex flex-col gap-6">
					<Card>
						<CardContent className="flex flex-col gap-4">
							<h2 className="text-sm font-semibold">Datos de contacto y envío</h2>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="primerNombre">Primer nombre *</Label>
									<Input id="primerNombre" value={primerNombre} onChange={(e) => setPrimerNombre(e.target.value)} placeholder="Ej. Juan" />
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="apellidos">Apellidos *</Label>
									<Input id="apellidos" value={apellidos} onChange={(e) => setApellidos(e.target.value)} placeholder="Ej. Pérez García" />
								</div>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="contacto">Email *</Label>
								<Input id="contacto" type="email" value={contacto} onChange={(e) => setContacto(e.target.value)} placeholder="correo@ejemplo.com" autoComplete="email" />
								<p className="text-xs text-muted-foreground">Usaremos este email para contactarte sobre tu pedido.</p>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="telefono">Teléfono (8 dígitos) *</Label>
								<Input id="telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="88888888" maxLength={8} />
								<p className="text-xs text-muted-foreground">Usaremos este número para confirmar tu SINPE.</p>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="direccion">Dirección exacta *</Label>
								<Input id="direccion" value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Provincia, cantón, distrito, señas" />
							</div>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="provincia">Provincia *</Label>
									<select
										id="provincia"
										value={provincia}
										onChange={(e) => setProvincia(e.target.value as Provincia)}
										className="h-7 w-full rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30"
									>
										{PROVINCIAS.map((prov) => (
											<option key={prov} value={prov}>
												{prov}
											</option>
										))}
									</select>
								</div>
								<div className="flex flex-col gap-1.5">
									<Label htmlFor="canton">Cantón *</Label>
									<select
										id="canton"
										value={canton}
										onChange={(e) => setCanton(e.target.value)}
										className="h-7 w-full rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30"
									>
										{(CANTONES_BY_PROVINCIA[provincia]).map((c) => (
											<option key={c} value={c}>
												{c}
											</option>
										))}
									</select>
								</div>
							</div>
							<div className="flex flex-col gap-1.5">
								<Label htmlFor="proveedor">Proveedor de envío *</Label>
								<select
									id="proveedor"
									value={proveedorId}
									onChange={(e) => setProveedorId(Number(e.target.value))}
									className="h-7 w-full rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30"
									disabled={isMixto || proveedoresFiltrados.length === 0}
								>
									<option value={0}>Seleccionar...</option>
									{proveedoresFiltrados.map((p) => (
										<option key={p.id} value={p.id}>
											{p.nombre} {p.enviaLocal ? "(Local)" : "(Externo)"} - {p.enviaLocal ? `CRC ${Number(p.precioFijo).toFixed(2)}` : `CRC ${Number(p.precioPorPeso).toFixed(2)}/g`}
										</option>
									))}
								</select>
								<p className="text-xs text-muted-foreground">
									{isMixto
										? "Carrito mixto no permitido."
										: has1or3
											? "Solo proveedores externos para Group Buy / Pre-orden."
											: "Solo proveedores locales para productos disponibles."}
								</p>
							</div>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="flex flex-col gap-3">
							<h2 className="text-sm font-semibold">Productos</h2>
							{items.map((item) => (
								<div key={item.id} className="flex gap-3 py-2">
									<div className="h-14 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
										{item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-cover" /> : <div className="h-full w-full bg-gradient-to-br from-muted-foreground/20 to-muted-foreground/5" />}
									</div>
									<div className="flex flex-1 flex-col min-w-0">
										<p className="text-sm font-medium truncate">{item.name}</p>
										{item.opcionesDetalle && (
											<p className="text-xs text-muted-foreground truncate">{item.opcionesDetalle}</p>
										)}
										<p className="text-xs text-muted-foreground">x{item.quantity} · {formatCrc(item.price)} c/u</p>
									</div>
									<p className="text-sm font-medium shrink-0">{formatCrc(item.price * item.quantity)}</p>
								</div>
							))}
						</CardContent>
					</Card>
				</div>

				{/* Summary */}
				<div className="lg:sticky lg:top-24 lg:self-start">
					<Card>
						<CardContent className="flex flex-col gap-4">
							<h2 className="text-sm font-semibold">Resumen</h2>
							<div className="flex justify-between text-sm">
								<span className="text-muted-foreground">Subtotal</span>
								<span className="font-medium">{formatCrc(preview.subtotal)}</span>
							</div>
							<div className="flex justify-between text-sm">
								<span className="text-muted-foreground">Envío {preview.pesoTotal ? `(${preview.pesoTotal}g)` : ""}</span>
								<span className="font-medium">{proveedorId ? formatCrc(preview.costoEnvio) : <span className="text-muted-foreground">—</span>}</span>
							</div>
							<div className="flex justify-between text-sm">
								<span className="text-muted-foreground">IVA (13%)</span>
								<span className="font-medium">{proveedorId ? formatCrc(preview.iva) : <span className="text-muted-foreground">—</span>}</span>
							</div>
							<Separator />
							<div className="flex justify-between text-base font-semibold">
								<span>Total a pagar (SINPE)</span>
								<span>{proveedorId ? formatCrc(preview.total) : formatCrc(preview.subtotal)}</span>
							</div>
							<p className="text-xs text-muted-foreground">El total incluye envío + IVA. Solo SINPE Móvil por el momento.</p>
							<div className="flex justify-center py-2">
								<Turnstile
									siteKey={import.meta.env.VITE_TURNSTILE_KEY as string}
									onVerify={handleTurnstileVerify}
									onExpire={handleTurnstileExpire}
								/>
							</div>
							{!turnstileToken && (
								<p className="text-xs text-muted-foreground text-center">Verificando que no sos un bot — modo manejado por Cloudflare</p>
							)}
							<Button className="w-full mt-2" size="lg" onClick={handleSubmit} disabled={createMutation.isPending || isMixto || items.length === 0 || !turnstileToken}>
								{createMutation.isPending ? "Creando pedido..." : `Pagar con SINPE - ${proveedorId ? formatCrc(preview.total) : formatCrc(preview.subtotal)}`}
							</Button>
							<Button variant="outline" asChild className="w-full">
								<Link to="/cart">Volver al carrito</Link>
							</Button>
						</CardContent>
					</Card>
				</div>
			</div>

			<SinpeSuccessDialog open={successOpen} onOpenChange={handleDialogChange} pedidoId={pedidoResult?.id ?? null} total={pedidoResult?.total ?? null} subtotal={pedidoResult?.subtotal ?? null} costoEnvio={pedidoResult?.costoEnvio ?? null} />
		</div>
	)
}
