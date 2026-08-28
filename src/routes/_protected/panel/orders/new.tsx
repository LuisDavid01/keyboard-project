import { createFileRoute, useNavigate } from "@tanstack/react-router"
import { useState, useEffect } from "react"
import { toast } from "sonner"
import { Button } from "#/components/ui/button"
import { Input } from "#/components/ui/input"
import { Label } from "#/components/ui/label"
import { useProveedores } from "#/hooks/use-proveedores"
import { useProductosPaginados } from "#/hooks/use-productos"
import { useCreatePedido } from "#/hooks/use-pedidos"
import { useCategorias } from "#/hooks/use-categorias"
import { ProductPagination } from "#/components/store/product-pagination"
import { PRODUCT_TIPOS } from "#/constants/product-tipos"
import { PROVINCIAS, CANTONES_BY_PROVINCIA, type Provincia } from "#/constants/provincias"
import { IconPlus, IconTrash, IconMinus } from "@tabler/icons-react"

export const Route = createFileRoute("/_protected/panel/orders/new")({
	component: RouteComponent,
})

type OrderItem = {
	productoId: number
	nombre: string
	precio: string
	tipoProducto: number
	cantidad: number
}

function RouteComponent() {
	const navigate = useNavigate()
	const { data: proveedores = [] } = useProveedores()
	const { data: categorias = [] } = useCategorias()

	const [primerNombre, setPrimerNombre] = useState("")
	const [apellidos, setApellidos] = useState("")
	const [contacto, setContacto] = useState("")
	const [direccion, setDireccion] = useState("")
	const [telefono, setTelefono] = useState("")
	const [provincia, setProvincia] = useState<Provincia>("San Jose")
	const [canton, setCanton] = useState<string>("San Jose")
	const [proveedorId, setProveedorId] = useState<number>(0)

	useEffect(() => {
		const cantones = CANTONES_BY_PROVINCIA[provincia]
		if (!cantones.includes(canton)) {
			setCanton(cantones[0] ?? "")
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [provincia])

	const [search, setSearch] = useState("")
	const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined)
	const [page, setPage] = useState(1)
	const [pageSize, setPageSize] = useState<number | undefined>(12)

	const categoriaIds = categoriaId ? [categoriaId] : undefined
	const { data: paginated, isLoading } = useProductosPaginados(categoriaIds, search || undefined, page, pageSize)
	const items = paginated?.items ?? []
	const total = paginated?.total ?? 0

	const [orderItems, setOrderItems] = useState<OrderItem[]>([])
	const [quantities, setQuantities] = useState<Record<number, number>>({})

	const createMutation = useCreatePedido()

	const getQty = (id: number) => quantities[id] ?? 1
	const setQty = (id: number, val: number) => {
		const clamped = Math.max(1, Math.min(99, val))
		setQuantities((prev) => ({ ...prev, [id]: clamped }))
	}

	const handleAdd = (prod: any) => {
		if (prod.tipoProducto === 4) {
			toast.error("Producto sin stock no se puede agregar")
			return
		}
		const qty = getQty(prod.id)
		setOrderItems((prev) => {
			const existing = prev.find((p) => p.productoId === prod.id)
			if (existing) {
				return prev.map((p) => (p.productoId === prod.id ? { ...p, cantidad: p.cantidad + qty } : p))
			}
			return [...prev, { productoId: prod.id, nombre: prod.nombre, precio: prod.precio, tipoProducto: prod.tipoProducto, cantidad: qty }]
		})
		toast.success(`${prod.nombre} agregado`)
	}

	const handleRemove = (productoId: number) => {
		setOrderItems((prev) => prev.filter((p) => p.productoId !== productoId))
	}

	const updateOrderQty = (productoId: number, cantidad: number) => {
		if (cantidad <= 0) {
			handleRemove(productoId)
			return
		}
		setOrderItems((prev) => prev.map((p) => (p.productoId === productoId ? { ...p, cantidad } : p)))
	}

	const subtotal = orderItems.reduce((acc, item) => acc + Number(item.precio) * item.cantidad, 0)
	const totalCalc = Math.round(subtotal * 1.13 * 100) / 100

	const handleSubmit = () => {
		if (!primerNombre.trim() || !apellidos.trim()) {
			toast.error("Completa primer nombre y apellidos")
			return
		}
		if (!contacto.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto.trim())) {
			toast.error("Ingresa un email válido")
			return
		}
		if (!direccion.trim() || !telefono.trim()) {
			toast.error("Completa dirección y teléfono")
			return
		}
		if (!provincia.trim() || !canton.trim()) {
			toast.error("Selecciona provincia y cantón")
			return
		}
		if (!proveedorId) {
			toast.error("Selecciona un proveedor")
			return
		}
		if (orderItems.length === 0) {
			toast.error("Agrega al menos un producto")
			return
		}

		createMutation.mutate(
			{
				data: {
					primerNombre: primerNombre.trim(),
					apellidos: apellidos.trim(),
					contacto: contacto.trim().toLowerCase(),
					direccion: direccion.trim(),
					telefono: telefono.trim(),
					provincia: provincia.trim(),
					canton: canton.trim(),
					proveedorId,
					productos: orderItems.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
				},
			},
			{
				onSuccess: () => {
					toast.success("Orden creada")
					navigate({ to: "/panel/orders" })
				},
				onError: (err) => toast.error(err.message),
			},
		)
	}

	return (
		<div className="flex flex-1 flex-col gap-6 p-4 pt-0">
			<h1 className="text-lg font-semibold">Nueva Orden</h1>

			<div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px]">
				<div className="flex flex-col gap-6">
					<div className="rounded-lg border p-4 flex flex-col gap-4">
						<h2 className="text-sm font-semibold">Datos de contacto</h2>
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
							<Input id="direccion" value={direccion} onChange={(e) => setDireccion(e.target.value)} placeholder="Dirección de envío" />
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
									{(CANTONES_BY_PROVINCIA[provincia] ?? []).map((c) => (
										<option key={c} value={c}>
											{c}
										</option>
									))}
								</select>
								<p className="text-xs text-muted-foreground">Solo cantones de {provincia}</p>
							</div>
						</div>
						<div className="flex flex-col gap-1.5">
							<Label htmlFor="proveedor">Proveedor</Label>
							<select
								id="proveedor"
								value={proveedorId}
								onChange={(e) => setProveedorId(Number(e.target.value))}
								className="h-7 w-full rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 dark:bg-input/30"
							>
								<option value={0}>Seleccionar...</option>
								{proveedores.map((p) => (
									<option key={p.id} value={p.id}>
										{p.nombre} {p.enviaLocal ? "(Local)" : "(Externo)"}
									</option>
								))}
							</select>
							<p className="text-xs text-muted-foreground">Todos los proveedores se muestran; la validación de tipo (local vs externo) se hace en el servidor.</p>
						</div>
					</div>

					<div className="rounded-lg border p-4 flex flex-col gap-4">
						<h2 className="text-sm font-semibold">Agregar productos</h2>

						<div className="flex flex-col gap-4 sm:flex-row sm:items-end">
							<div className="flex flex-col gap-1.5 flex-1">
								<Label htmlFor="search">Buscar</Label>
								<Input
									id="search"
									value={search}
									onChange={(e) => {
										setSearch(e.target.value)
										setPage(1)
									}}
									placeholder="Buscar producto..."
								/>
							</div>
							<div className="flex flex-col gap-1.5 sm:w-[200px]">
								<Label htmlFor="categoria">Categoría</Label>
								<select
									id="categoria"
									value={categoriaId ?? 0}
									onChange={(e) => {
										const val = Number(e.target.value)
										setCategoriaId(val || undefined)
										setPage(1)
									}}
									className="h-7 w-full rounded-md border border-input bg-input/20 px-2 py-0.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
								>
									<option value={0}>Todas</option>
									{categorias.map((cat: any) => (
										<option key={cat.id} value={cat.id}>
											{cat.nombre}
										</option>
									))}
								</select>
							</div>
						</div>

						{isLoading ? (
							<p className="text-sm text-muted-foreground py-8 text-center">Cargando productos...</p>
						) : items.length === 0 ? (
							<p className="text-sm text-muted-foreground py-8 text-center">No se encontraron productos</p>
						) : (
							<div className="flex flex-col gap-3">
								{items.map((prod: any) => {
									const isSinStock = prod.tipoProducto === 4
									return (
										<div
											key={prod.id}
											className={`flex gap-3 rounded-md border p-3 ${isSinStock ? "opacity-50 bg-muted/20" : "hover:bg-muted/20"}`}
										>
											{prod.imagen ? (
												<img src={prod.imagen} alt={prod.nombre} className="h-12 w-12 rounded object-cover" />
											) : (
												<div className="h-12 w-12 rounded bg-muted" />
											)}
											<div className="flex-1 min-w-0">
												<p className="text-sm font-medium truncate">{prod.nombre}</p>
												<p className="text-xs text-muted-foreground truncate">{prod.categoriaNombre} • {PRODUCT_TIPOS[prod.tipoProducto as keyof typeof PRODUCT_TIPOS] ?? prod.tipoProducto}</p>
												<p className="text-xs font-medium">S/. {Number(prod.precio).toFixed(2)}</p>
												{isSinStock && <span className="text-[0.65rem] font-medium text-destructive">Sin stock</span>}
											</div>
											<div className="flex flex-col items-end gap-2">
												<div className="flex items-center gap-1">
													<Button
														variant="outline"
														size="icon-xs"
														disabled={isSinStock}
														onClick={() => setQty(prod.id, getQty(prod.id) - 1)}
													>
														<IconMinus />
													</Button>
													<Input
														type="number"
														value={getQty(prod.id)}
														disabled={isSinStock}
														onChange={(e) => setQty(prod.id, Number(e.target.value))}
														className="h-7 w-12 text-center"
														min={1}
														max={99}
													/>
													<Button
														variant="outline"
														size="icon-xs"
														disabled={isSinStock}
														onClick={() => setQty(prod.id, getQty(prod.id) + 1)}
													>
														<IconPlus />
													</Button>
												</div>
												<Button size="xs" disabled={isSinStock} onClick={() => handleAdd(prod)}>
													{isSinStock ? "Sin stock" : "Agregar"}
												</Button>
											</div>
										</div>
									)
								})}
							</div>
						)}

						<ProductPagination
							currentPage={page}
							totalItems={total}
							pageSize={pageSize}
							onPageChange={setPage}
							onPageSizeChange={(size) => {
								setPageSize(size)
								setPage(1)
							}}
						/>
					</div>
				</div>

				<div className="rounded-lg border p-4 h-fit sticky top-4 flex flex-col gap-4">
					<h2 className="text-sm font-semibold">Resumen de la orden</h2>
					{orderItems.length === 0 ? (
						<p className="text-sm text-muted-foreground">No hay productos agregados</p>
					) : (
						<div className="flex flex-col gap-3">
							{orderItems.map((item) => (
								<div key={item.productoId} className="flex gap-2 rounded border p-2 text-xs">
									<div className="flex-1">
										<p className="font-medium truncate">{item.nombre}</p>
										<p className="text-muted-foreground">S/. {Number(item.precio).toFixed(2)} c/u</p>
									</div>
									<div className="flex items-center gap-1">
										<Button variant="outline" size="icon-xs" onClick={() => updateOrderQty(item.productoId, item.cantidad - 1)}>
											<IconMinus />
										</Button>
										<span className="w-6 text-center">{item.cantidad}</span>
										<Button variant="outline" size="icon-xs" onClick={() => updateOrderQty(item.productoId, item.cantidad + 1)}>
											<IconPlus />
										</Button>
										<Button variant="destructive" size="icon-xs" onClick={() => handleRemove(item.productoId)}>
											<IconTrash />
										</Button>
									</div>
									<div className="text-right min-w-[60px]">
										<p className="font-medium">S/. {(Number(item.precio) * item.cantidad).toFixed(2)}</p>
									</div>
								</div>
							))}
						</div>
					)}

					<div className="border-t pt-3 flex flex-col gap-1 text-sm">
						<div className="flex justify-between">
							<span className="text-muted-foreground">Subtotal</span>
							<span className="font-medium">S/. {subtotal.toFixed(2)}</span>
						</div>
						<div className="flex justify-between">
							<span className="text-muted-foreground">IVA 13%</span>
							<span className="font-medium">S/. {(totalCalc - subtotal).toFixed(2)}</span>
						</div>
						<div className="flex justify-between font-semibold border-t pt-2 mt-1">
							<span>Total</span>
							<span>S/. {totalCalc.toFixed(2)}</span>
						</div>
					</div>

					<div className="flex gap-2 justify-end pt-2">
						<Button variant="outline" onClick={() => navigate({ to: "/panel/orders" })}>
							Cancelar
						</Button>
						<Button onClick={handleSubmit} disabled={createMutation.isPending || orderItems.length === 0}>
							{createMutation.isPending ? "Creando..." : "Crear Orden"}
						</Button>
					</div>
				</div>
			</div>
		</div>
	)
}
