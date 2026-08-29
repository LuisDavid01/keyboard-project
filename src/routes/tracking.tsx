import { createFileRoute, redirect, Link } from "@tanstack/react-router"
import { z } from "zod"
import { getTrackingPedido, resendTrackingEmail } from "#/functions/tracking.functions"
import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "#/components/ui/card"
import { Button } from "#/components/ui/button"
import { Separator } from "#/components/ui/separator"
import { PEDIDO_ESTADOS } from "#/constants/pedido-estados"

const searchSchema = z.object({
	token: z.string().optional(),
})

export const Route = createFileRoute("/tracking")({
	validateSearch: searchSchema,
	loaderDeps: ({ search }) => ({ token: search.token }),
	loader: async ({ deps }) => {
		const token = deps.token
		if (!token) throw redirect({ to: "/" })
		try {
			const pedido = await getTrackingPedido({ data: { token } })
			return { pedido, expired: false as const, token }
		} catch (e: any) {
			const code = e?.code ?? e?.message
			if (code === "TOKEN_EXPIRED") {
				return { pedido: null, expired: true as const, token, payload: e.payload ?? null }
			}
			// TOKEN_INVALID o cualquier otro → sacar de la página
			throw redirect({ to: "/" })
		}
	},
	component: TrackingComponent,
})

function formatCrc(v: string | number) {
	const n = typeof v === "string" ? Number(v) : v
	return `CRC ${n.toFixed(2)}`
}

const STEPPER: { id: number; label: string }[] = [
	{ id: 1, label: "Sin confirmar" },
	{ id: 2, label: "En proceso" },
	{ id: 3, label: "En tránsito" },
	{ id: 4, label: "Entregado" },
]

function TrackingComponent() {
	const data = Route.useLoaderData() as any

	if (data.expired) {
		return <ExpiredView token={data.token} />
	}

	const pedido = data.pedido
	return <TrackingView pedido={pedido} />
}

function ExpiredView({ token }: { token: string }) {
	const [done, setDone] = useState(false)
	const m = useMutation({
		mutationFn: () => resendTrackingEmail({ data: { token } }),
		onSuccess: () => {
			setDone(true)
			toast.success("Te enviamos un nuevo enlace a tu correo")
		},
		onError: (e: any) => toast.error(e.message ?? "No se pudo reenviar"),
	})

	return (
		<div className="min-h-screen bg-[#f8fafc] flex flex-col">
			<header className="border-b bg-white">
				<div className="mx-auto max-w-3xl px-4 py-4 flex items-center justify-between">
					<Link to="/" className="font-semibold tracking-tight text-sm">The Keyboard Vault</Link>
					<span className="text-xs text-muted-foreground">Seguimiento</span>
				</div>
			</header>
			<div className="flex-1 flex items-center justify-center px-4 py-16">
				<Card className="w-full max-w-lg text-center">
					<CardHeader className="items-center">
						<div className="size-10 rounded-full bg-amber-500/15 flex items-center justify-center text-amber-600 text-lg">◷</div>
						<CardTitle className="mt-2">Enlace expirado</CardTitle>
						<CardDescription className="max-w-sm">
							Tu enlace de seguimiento expiró (válido por 30 días). Podemos enviarte uno nuevo a tu correo registrado.
						</CardDescription>
					</CardHeader>
					<CardContent className="flex flex-col gap-3">
						{done ? (
							<div className="rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3">
								Listo — revisá tu correo. El nuevo enlace es válido por 30 días.
							</div>
						) : (
							<Button onClick={() => m.mutate()} disabled={m.isPending} className="w-full">
								{m.isPending ? "Enviando..." : "Reenviar enlace a mi correo"}
							</Button>
						)}
						<Button variant="outline" asChild className="w-full">
							<Link to="/">Volver al inicio</Link>
						</Button>
						<p className="text-xs text-muted-foreground">Si no recibís el correo en unos minutos, revisá spam.</p>
					</CardContent>
				</Card>
			</div>
		</div>
	)
}

function TrackingView({ pedido }: { pedido: any }) {
	const estado: number = pedido.estado
	const isCancelada = estado === 0

	return (
		<div className="min-h-screen bg-[#f8fafc]">
			<header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
				<div className="mx-auto max-w-3xl px-4 py-3 flex items-center justify-between">
					<Link to="/" className="font-semibold tracking-tight text-sm">The Keyboard Vault</Link>
					<div className="flex items-center gap-2">
						<span className="text-xs text-muted-foreground hidden sm:inline">Seguimiento</span>
						<span className="inline-flex items-center gap-1.5 rounded-full border bg-white px-2.5 py-1 text-xs font-medium">
							<span className={`size-2 rounded-full ${isCancelada ? "bg-red-500" : estado === 4 ? "bg-emerald-500" : "bg-violet-500"}`} />
							{(PEDIDO_ESTADOS as Record<number, string>)[estado] ?? `Estado ${estado}`}
						</span>
					</div>
				</div>
			</header>

			<main className="mx-auto max-w-3xl px-4 py-8 flex flex-col gap-6">
				{/* Hero Stripe-like */}
				<div>
					<p className="text-xs font-semibold tracking-widest uppercase text-muted-foreground">Pedido #{String(pedido.id).slice(0, 8)}</p>
					<h1 className="text-2xl font-semibold tracking-tight mt-1">Seguimiento de tu pedido</h1>
					<p className="text-sm text-muted-foreground mt-1">
						Hola {pedido.primerNombre} — acá podés ver el estado, productos y datos de envío. Enlace seguro válido por 30 días.
					</p>
				</div>

				{isCancelada ? (
					<Card className="border-red-200 bg-red-50/60">
						<CardContent className="py-6 text-sm text-red-800">
							Este pedido fue <strong>cancelado</strong>. Si tenés dudas, contactanos por el correo de tu pedido.
						</CardContent>
					</Card>
				) : (
					<Card>
						<CardContent className="pt-2">
							<div className="flex items-center justify-between gap-2 py-2">
								{STEPPER.map((s, idx) => {
									const reached = estado >= s.id
									const isCurrent = estado === s.id
									return (
										<div key={s.id} className="flex flex-1 items-center gap-2">
											<div className="flex flex-col items-center gap-1.5 flex-1">
												<div
													className={`size-7 rounded-full flex items-center justify-center text-xs font-semibold border ${reached ? "bg-[#111827] text-white border-[#111827]" : "bg-white text-muted-foreground border-border"} ${isCurrent ? "ring-2 ring-violet-500 ring-offset-2" : ""}`}
												>
													{reached ? "✓" : idx + 1}
												</div>
												<span className={`text-[11px] text-center leading-tight ${isCurrent ? "font-semibold text-foreground" : reached ? "text-foreground" : "text-muted-foreground"}`}>{s.label}</span>
											</div>
											{idx < STEPPER.length - 1 && (
												<div className={`h-px flex-1 mb-6 ${estado > s.id ? "bg-[#111827]" : "bg-border"}`} />
											)}
										</div>
									)
								})}
							</div>
							<p className="text-xs text-muted-foreground mt-1">Actualizado: {new Date(pedido.updatedAt).toLocaleString("es-CR")}</p>
						</CardContent>
					</Card>
				)}

				<div className="grid gap-6 md:grid-cols-[1.6fr_0.9fr]">
					<Card>
						<CardHeader>
							<CardTitle className="text-sm">Productos</CardTitle>
							<CardDescription>{pedido.productos?.length ?? 0} artículo(s)</CardDescription>
						</CardHeader>
						<CardContent className="flex flex-col gap-3">
							{(pedido.productos ?? []).map((p: any) => (
								<div key={p.id} className="flex gap-3 py-2 border-b last:border-0 last:pb-0">
									<div className="flex-1 min-w-0">
										<p className="text-sm font-medium truncate">{p.nombre}</p>
										{p.opcionesDetalle && (
											<p className="text-xs text-muted-foreground">{p.opcionesDetalle}</p>
										)}
										<p className="text-xs text-muted-foreground mt-1">x{p.cantidad} · {formatCrc(p.precioUnitario)} c/u</p>
									</div>
									<p className="text-sm font-medium shrink-0">{formatCrc(Number(p.precioUnitario) * Number(p.cantidad))}</p>
								</div>
							))}
							<Separator />
							<div className="flex flex-col gap-1.5 text-sm">
								<div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span className="font-medium">{formatCrc(pedido.subtotal)}</span></div>
								<div className="flex justify-between font-semibold text-base"><span>Total</span><span>{formatCrc(pedido.total)}</span></div>
								<p className="text-xs text-muted-foreground">Incluye envío + IVA 13%. Pago por SINPE Móvil.</p>
							</div>
						</CardContent>
					</Card>

					<div className="flex flex-col gap-6">
						<Card>
							<CardHeader>
								<CardTitle className="text-sm">Envío</CardTitle>
							</CardHeader>
							<CardContent className="text-sm leading-relaxed">
								<p className="font-medium">{pedido.primerNombre} {pedido.apellidos}</p>
								<p className="text-muted-foreground">{pedido.direccion}</p>
								<p className="text-muted-foreground">{pedido.canton}, {pedido.provincia}</p>
								<p className="mt-2"><span className="text-muted-foreground">Tel:</span> {pedido.telefono}</p>
								<p><span className="text-muted-foreground">Email:</span> {pedido.contacto}</p>
								<Separator className="my-3" />
								<p><span className="text-muted-foreground">Proveedor:</span> <span className="font-medium">{pedido.proveedorNombre}</span></p>
								<p className="text-xs text-muted-foreground mt-1">Creado: {new Date(pedido.createdAt).toLocaleString("es-CR")}</p>
							</CardContent>
						</Card>

						<Card className="bg-white">
							<CardContent className="pt-4 text-xs text-muted-foreground leading-relaxed">
								<p className="font-medium text-foreground text-sm">¿Necesitás ayuda?</p>
								<p className="mt-1">Respondé al correo donde recibiste el enlace de seguimiento. Este enlace es personal y vence en 30 días.</p>
							</CardContent>
						</Card>
					</div>
				</div>

				<div className="flex justify-center pt-2">
					<Button variant="outline" asChild><Link to="/">Volver a la tienda</Link></Button>
				</div>
			</main>
		</div>
	)
}
