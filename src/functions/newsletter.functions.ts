import { createServerFn } from "@tanstack/react-start"
import { db } from "#/server/db"
import { newsletterContacts } from "#/server/schema"
import { verifyTurnstile } from "#/lib/turnstile"
import { newsletterSchema } from "#/schemas/producto.schema"

export const subscribeNewsletter = createServerFn({ method: "POST" })
	.validator((data) => newsletterSchema.parse(data))
	.handler(async ({ data }) => {
		const ok = await verifyTurnstile(data.turnstileToken.trim())
		if (!ok) throw new Error("Verificación Turnstile fallida — intentá nuevamente")

		const email = data.email.trim().toLowerCase()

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
