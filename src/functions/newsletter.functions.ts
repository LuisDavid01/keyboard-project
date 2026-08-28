import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import { newsletterContacts } from "#/server/schema"
import { verifyTurnstile } from "#/lib/turnstile"

export const subscribeNewsletter = createServerFn({ method: "POST" })
	.validator((data: { email: string; turnstileToken: string }) => data)
	.handler(async ({ data }) => {
		if (!data.turnstileToken?.trim()) throw new Error("Verificación anti-bot requerida")
		const ok = await verifyTurnstile(data.turnstileToken.trim())
		if (!ok) throw new Error("Verificación Turnstile fallida — intentá nuevamente")

		const email = data.email.trim().toLowerCase()
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error("Email inválido")

		try {
			await db.insert(newsletterContacts).values({
				id: crypto.randomUUID(),
				email,
			})
			return { ok: true }
		} catch (e: any) {
			const code = e?.code ?? e?.cause?.code
			const msg = String(e?.message ?? "") + String(e?.cause?.message ?? "")
			const isDup =
				code === "23505" ||
				msg.includes("newsletter_contacts_email_key") ||
				msg.includes("duplicate key") ||
				msg.includes("unique")
			if (isDup) throw new Error("DUPLICATE_EMAIL")
			throw new Error("No se pudo suscribir, intentá nuevamente")
		}
	})
