import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"
import { Label } from "#/components/ui/label"
import { usePedidoById, useUpdatePedido } from "#/hooks/use-pedidos"
import { PEDIDO_ESTADO_OPTIONS, PEDIDO_ESTADOS } from "#/constants/pedido-estados"
import type { PedidoEstado } from "#/constants/pedido-estados"
import { PROVINCIAS, CANTONES_BY_PROVINCIA  } from "#/constants/provincias"
import type {Provincia} from "#/constants/provincias";

export const Route = createFileRoute("/_protected/panel/orders/$orderId/edit")({
	component: RouteComponent,
})

function RouteComponent() {
	const { orderId } = Route.useParams()
	const navigate = useNavigate()
	const { data: pedido, isLoading, isError, error } = usePedidoById(orderId)
	const updateMutation = useUpdatePedido()

	const [primerNombre, setPrimerNombre] = useState("")
	const [apellidos, setApellidos] = useState("")
	const [contacto, setContacto] = useState("")
	const [direccion, setDireccion] = useState("")
	const [telefono, setTelefono] = useState("")
	const [provincia, setProvincia] = useState<Provincia>("San Jose")
	const [canton, setCanton] = useState("San Jose")
	const [estado, setEstado] = useState<PedidoEstado>(1)

	useEffect(() => {
		if (pedido) {
			setPrimerNombre((pedido as any).primerNombre ?? "")
			setApellidos((pedido as any).apellidos ?? "")
			setContacto(pedido.contacto)
			setDireccion(pedido.direccion)
			setTelefono(pedido.telefono)
			setProvincia(pedido.provincia as Provincia)
			setCanton(pedido.canton)
			setEstado(pedido.estado as PedidoEstado)
		}
	}, [pedido])

	useEffect(() => {
		const cantones = CANTONES_BY_PROVINCIA[provincia]
		if (!cantones.includes(canton)) {
			setCanton(cantones[0] ?? "")
		}
	}, [provincia])

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault()
		if (!primerNombre.trim() || !apellidos.trim()) {
			toast.error("Primer nombre y apellidos son requeridos")
			return
		}
		if (!contacto.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto.trim())) {
			toast.error("Email inválido")
			return
		}
		if (!provincia.trim() || !canton.trim()) {
			toast.error("Provincia y cantón son requeridos")
			return
		}
		updateMutation.mutate(
			{ data: { id: orderId, primerNombre: primerNombre.trim(), apellidos: apellidos.trim(), contacto: contacto.trim().toLowerCase(), direccion, telefono, provincia, canton, estado } },
			{
				onSuccess: () => {
					toast.success("Orden actualizada")
					navigate({ to: "/panel/orders" })
				},
				onError: (err) => toast.error(err.message),
			},
		)
	}

	if (isLoading) {
		return (
			<div className="flex flex-1 items-center justify-center p-8">
				<p className="text-sm text-muted-foreground">Cargando orden...</p>
			</div>
		)
	}

	if (isError) {
		return (
			<div className="flex flex-col items-center gap-3 p-8">
				<p className="text-sm text-destructive">{(error).message || "Error al cargar orden"}</p>
				<Button variant="outline" onClick={() => navigate({ to: "/panel/orders" })}>
					Volver
				</Button>
			</div>
		)
	}

	if (!pedido) return null

	const subtotal = Number(pedido.subtotal)
	const total = Number(pedido.total)
	const iva = total - subtotal

	return (
		<div className="flex flex-1 flex-col gap-6 p-4 pt-0">
			<div className="flex items-center justify-between">
				<h1 className="text-lg font-semibold">Editar Orden #{pedido.id.slice(0, 8)}</h1>
				<Button variant="outline" onClick={() => navigate({ to: "/panel/orders" })}>
					Volver
				</Button>
			</div>

			<form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-3xl">
				<div className="rounded-lg border p-4 flex flex-col gap-4">
					<h2 className="text-sm font-semibold">Datos editables</h2>

					<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="primerNombre">Primer nombre *</Label>
							<Input id="primerNombre" value={primerNombre} onChange={(e) => setPrimerNombre(e.target.value)} placeholder="Juan" />
						</div>
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="apellidos">Apellidos *</Label>
							<Input id="apellidos" value={apellidos} onChange={(e) => setApellidos(e.target.value)} placeholder="Pérez García" />
						</div>
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="contacto">Email *</Label>
						<Input id="contacto" type="email" value={contacto} onChange={(e) => setContacto(e.target.value)} placeholder="correo@ejemplo.com" autoComplete="email" />
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="direccion">Dirección</Label>
						<Input id="direccion" value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Dirección" />
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="telefono">Teléfono</Label>
						<Input id="telefono" value={telefono} onChange={(e) => setTelefono(e.target.value)} placeholder="Teléfono" />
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
							<p className="text-xs text-muted-foreground">Solo cantones de {provincia}</p>
						</div>
					</div>

					<div className="flex flex-col gap-1.5">
						<Label htmlFor="estado">Estado</Label>
						<select
							id="estado"
							value={estado}
							onChange={(e) => setEstado(Number(e.target.value) as PedidoEstado)}
							className="h-7 w-full rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30"
						>
							{PEDIDO_ESTADO_OPTIONS.map((opt) => (
								<option key={opt.value} value={opt.value}>
									{opt.label}
								</option>
							))}
						</select>
					</div>

					<div className="flex justify-end">
						<Button type="submit" disabled={updateMutation.isPending}>
							{updateMutation.isPending ? "Guardando..." : "Guardar cambios"}
						</Button>
					</div>
				</div>
			</form>

			<div className="rounded-lg border p-4 flex flex-col gap-4 max-w-3xl">
				<h2 className="text-sm font-semibold">Productos (solo visualización)</h2>
				<p className="text-xs text-muted-foreground">Proveedor: {pedido.proveedorNombre} • Estado: {PEDIDO_ESTADOS[pedido.estado as keyof typeof PEDIDO_ESTADOS]}</p>

				<div className="rounded-lg border ring-1 ring-foreground/10 overflow-hidden">
					<table className="w-full caption-bottom text-xs">
						<thead className="border-b">
							<tr>
								<th className="h-8 px-3 text-left font-medium text-muted-foreground">Producto</th>
								<th className="h-8 px-3 text-right font-medium text-muted-foreground">Precio</th>
								<th className="h-8 px-3 text-center font-medium text-muted-foreground">Cantidad</th>
								<th className="h-8 px-3 text-right font-medium text-muted-foreground">Subtotal</th>
							</tr>
						</thead>
						<tbody>
							{pedido.productos.map((prod) => (
								<tr key={prod.id} className="border-b">
									<td className="p-3">
										<p className="font-medium">{prod.nombre}</p>
										{prod.opcionesDetalle && (
											<p className="text-muted-foreground truncate max-w-[200px]">{prod.opcionesDetalle}</p>
										)}
									</td>
									<td className="p-3 text-right">S/. {Number(prod.precioUnitario).toFixed(2)}</td>
									<td className="p-3 text-center">{prod.cantidad}</td>
									<td className="p-3 text-right font-medium">S/. {(Number(prod.precioUnitario) * prod.cantidad).toFixed(2)}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>

				<div className="flex flex-col gap-1 text-sm border-t pt-3">
					<div className="flex justify-between">
						<span className="text-muted-foreground">Subtotal</span>
						<span className="font-medium">S/. {subtotal.toFixed(2)}</span>
					</div>
					<div className="flex justify-between">
						<span className="text-muted-foreground">IVA 13%</span>
						<span className="font-medium">S/. {iva.toFixed(2)}</span>
					</div>
					<div className="flex justify-between font-semibold border-t pt-2 mt-1">
						<span>Total</span>
						<span>S/. {total.toFixed(2)}</span>
					</div>
				</div>

				<div className="text-xs text-muted-foreground">
					<p>Provincia: {pedido.provincia} • Cantón: {pedido.canton} • Método: {pedido.methodo}</p>
					<p>Creado: {new Date(pedido.createdAt).toLocaleDateString("es-PE")}</p>
				</div>
			</div>
		</div>
	)
}
