import { env } from '#/env'
import { Resend } from 'resend'

const resend = new Resend(env.RESEND_API_KEY)

// Usa onboarding@resend.dev para pruebas sin dominio verificado.
// Cuando tengas dominio verificado en Resend, cambia a ej: 'The Keyboard Vault <pedidos@tudominio.com>'
const FROM = 'The Keyboard Vault <onboarding@resend.dev>'

export async function sendEmail(to: string, subject: string, html: string, textFallback?: string) {
	try {
		const { error } = await resend.emails.send({
			from: FROM,
			to,
			subject,
			html,
			text: textFallback ?? html.replace(/<[^>]*>/g, ' '),
		})
		if (error) {
			console.log('[email] resend error:', error)
		}
	} catch (e) {
		console.log('[email] send failed:', e)
	}
}
