import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "#/components/ui/dialog"
import { Button } from "#/components/ui/button"
import { Separator } from "#/components/ui/separator"
import { SINPE_PHONE, SINPE_HOLDER, getSinpeWhatsAppLink } from "#/constants/sinpe"
import { IconCopy, IconBrandWhatsapp, IconCheck, IconShoppingBag } from "@tabler/icons-react"
import { toast } from "sonner"
import { Link } from "@tanstack/react-router"

type Props = {
	open: boolean
	onOpenChange: (open: boolean) => void
	pedidoId: string | null
	total: string | null
	subtotal?: string | null
	costoEnvio?: string | null
}

function formatCrc(value: string | null) {
	if (!value) return "—"
	const n = Number(value)
	if (isNaN(n)) return value
	return `CRC ${n.toFixed(2)}`
}

export function SinpeSuccessDialog({ open, onOpenChange, pedidoId, total, subtotal, costoEnvio }: Props) {
	const waLink = getSinpeWhatsAppLink(pedidoId ?? undefined, total ?? undefined)

	const copyPhone = async () => {
		try {
			await navigator.clipboard.writeText(SINPE_PHONE)
			toast.success("Número SINPE copiado")
		} catch {
			toast.error("No se pudo copiar")
		}
	}

	const copyTotal = async () => {
		if (!total) return
		try {
			await navigator.clipboard.writeText(total)
			toast.success("Monto copiado")
		} catch {
			toast.error("No se pudo copiar")
		}
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader className="items-center text-center">
					<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
						<IconCheck className="size-6 text-green-600 dark:text-green-400" />
					</div>
					<DialogTitle className="text-center text-base">¡Felicidades por tu compra!</DialogTitle>
					<DialogDescription className="text-center">
						Tu pedido <span className="font-mono font-medium text-foreground">{pedidoId?.slice(0, 8) ?? "—"}</span> fue creado con estado{" "}
						<span className="font-medium text-amber-600">Sin confirmar</span>.
					</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col gap-4">
					<div className="rounded-lg border bg-muted/20 p-4 flex flex-col gap-3">
						<p className="text-sm font-semibold">Instrucciones de pago – Solo SINPE Móvil</p>
						<p className="text-xs text-muted-foreground">
							Por el momento <span className="font-medium text-foreground">solo se acepta SINPE Móvil</span>. Realiza la transferencia por el total indicado al siguiente número:
						</p>

						<div className="rounded-md bg-background border p-3 flex flex-col gap-2">
							<div className="flex items-center justify-between gap-2">
								<div>
									<p className="text-xs text-muted-foreground">Número SINPE</p>
									<p className="text-lg font-bold tracking-wide">{SINPE_PHONE}</p>
									<p className="text-xs text-muted-foreground">{SINPE_HOLDER}</p>
								</div>
								<Button variant="outline" size="sm" onClick={copyPhone}>
									<IconCopy className="size-3.5" /> Copiar
								</Button>
							</div>
							<Separator />
							<div className="flex justify-between text-xs">
								<span className="text-muted-foreground">Subtotal</span>
								<span className="font-medium">{formatCrc(subtotal ?? null)}</span>
							</div>
							{costoEnvio && (
								<div className="flex justify-between text-xs">
									<span className="text-muted-foreground">Envío</span>
									<span className="font-medium">{formatCrc(costoEnvio)}</span>
								</div>
							)}
							<div className="flex justify-between text-sm font-semibold border-t pt-2 mt-1">
								<span>Monto a pagar (IVA incluido)</span>
								<span>{formatCrc(total)}</span>
							</div>
							<Button variant="ghost" size="xs" className="self-end" onClick={copyTotal}>
								<IconCopy className="size-3" /> Copiar monto
							</Button>
							<p className="text-[11px] text-muted-foreground">
								En el detalle del SINPE indica <span className="font-medium text-foreground">Pedido {pedidoId?.slice(0, 8)}</span>. Tu pedido será confirmado al verificar el pago (hasta 24h).
							</p>
						</div>

						<Button asChild className="w-full bg-[#25D366] hover:bg-[#20bd5a] text-white border-transparent">
							<a href={waLink} target="_blank" rel="noopener noreferrer">
								<IconBrandWhatsapp className="size-4" /> Confirmar por WhatsApp
							</a>
						</Button>
						<p className="text-[11px] text-center text-muted-foreground">Se abrirá WhatsApp con un mensaje prellenado. También puedes escribirnos directamente al {SINPE_PHONE}.</p>
					</div>

					<div className="flex gap-2">
						<Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
							Cerrar
						</Button>
						<Button asChild className="flex-1">
							<Link to="/" onClick={() => onOpenChange(false)}>
								<IconShoppingBag className="size-3.5" /> Seguir comprando
							</Link>
						</Button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	)
}
