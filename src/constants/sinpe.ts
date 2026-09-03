export const SINPE_PHONE = "87581964"
export const SINPE_HOLDER = "The Keyboard Vault"

export function getSinpeDigits() {
	return SINPE_PHONE.replace(/\D/g, "")
}

export function getSinpeWhatsAppLink(pedidoId?: string, total?: string) {
	const digits = getSinpeDigits()
	let text = `Hola, realicé el SINPE Móvil al ${SINPE_PHONE}`
	if (pedidoId) text += ` para el pedido ${pedidoId.slice(0, 8)}`
	if (total) text += ` por CRC ${total}`
	text += ". ¿Me confirman recepción?"
	return `https://wa.me/506${digits}?text=${encodeURIComponent(text)}`
}
