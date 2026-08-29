import { env } from "#/env"

export async function verifyTurnstile(token: string): Promise<boolean> {
	try {
		const form = new URLSearchParams()
		form.set("secret", env.TURNSTILE_SECRET_KEY)
		form.set("response", token)

		const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
			method: "POST",
			body: form,
		})
		// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion -- res.json() is unknown, need cast for property access
		const data = (await res.json()) as { success: boolean; "error-codes"?: string[] }
		if (!data.success) {
			console.log("[turnstile] verify failed:", data["error-codes"])
		}
		return data.success === true
	} catch (e) {
		console.log("[turnstile] verify error:", e)
		return false
	}
}
