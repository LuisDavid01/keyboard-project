import { env } from "#/env"

const TRACKING_EXPIRATION_SECONDS = 30 * 24 * 60 * 60 // 30 días

type TrackingPayload = {
	pid: string
	contacto: string
	iat: number
	exp: number
}

type VerifyResult =
	| { valid: true; expired: false; payload: TrackingPayload }
	| { valid: false; expired: true; payload: TrackingPayload | null }
	| { valid: false; expired: false; payload: null }

function base64UrlEncode(bytes: Uint8Array): string {
	let str = ""
	for (let i = 0; i < bytes.length; i++) str += String.fromCharCode(bytes[i]!)
	// btoa expects binary string latin1
	const b64 = btoa(str)
	return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
}

function base64UrlDecodeToString(b64url: string): string {
	const b64 = b64url.replace(/-/g, "+").replace(/_/g, "/")
	const pad = b64.length % 4 === 0 ? "" : "=".repeat(4 - (b64.length % 4))
	return atob(b64 + pad)
}

function base64UrlDecodeToBytes(b64url: string): Uint8Array {
	const binary = base64UrlDecodeToString(b64url)
	const bytes = new Uint8Array(binary.length)
	for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
	return bytes
}

async function getKey(): Promise<CryptoKey> {
	const enc = new TextEncoder()
	const keyData = enc.encode(env.SHIPPING_JWT_SECRET)
	return crypto.subtle.importKey("raw", keyData, { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"])
}

async function signHs256(data: string): Promise<string> {
	const key = await getKey()
	const enc = new TextEncoder()
	const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data))
	return base64UrlEncode(new Uint8Array(sig))
}

function timingSafeEqual(a: string, b: string): boolean {
	if (a.length !== b.length) return false
	let out = 0
	for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i)
	return out === 0
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
function normalizeEmail(email: string) {
	return email.trim().toLowerCase()
}

export async function createTrackingToken(pedidoId: string, contacto: string): Promise<string> {
	if (!contacto?.trim() || !EMAIL_RE.test(contacto.trim())) throw new Error("Contacto inválido para token")
	const contactoNorm = normalizeEmail(contacto)
	const now = Math.floor(Date.now() / 1000)
	const payload: TrackingPayload = {
		pid: pedidoId,
		contacto: contactoNorm,
		iat: now,
		exp: now + TRACKING_EXPIRATION_SECONDS,
	}
	const header = { alg: "HS256", typ: "JWT" }
	const enc = new TextEncoder()
	const headerB64 = base64UrlEncode(enc.encode(JSON.stringify(header)))
	const payloadB64 = base64UrlEncode(enc.encode(JSON.stringify(payload)))
	const data = `${headerB64}.${payloadB64}`
	const sig = await signHs256(data)
	return `${data}.${sig}`
}

export function getTrackingUrl(pedidoId: string, token: string): string {
	const base = env.SERVER_URL ?? "http://localhost:3000"
	return `${base}/tracking?token=${encodeURIComponent(token)}`
}

export async function verifyTrackingToken(
	token: string,
	opts?: { ignoreExpiration?: boolean },
): Promise<VerifyResult> {
	try {
		if (!token || typeof token !== "string") return { valid: false, expired: false, payload: null }
		const parts = token.split(".")
		if (parts.length !== 3) return { valid: false, expired: false, payload: null }
		const [headerB64, payloadB64, sigB64] = parts as [string, string, string]

		// verify signature
		const data = `${headerB64}.${payloadB64}`
		const expectedSig = await signHs256(data)
		if (!timingSafeEqual(expectedSig, sigB64)) {
			return { valid: false, expired: false, payload: null }
		}

		// decode payload
		let payload: TrackingPayload
		try {
			const json = base64UrlDecodeToString(payloadB64)
			payload = JSON.parse(json) as TrackingPayload
		} catch {
			return { valid: false, expired: false, payload: null }
		}

		if (!payload.pid || typeof payload.pid !== "string" || typeof payload.exp !== "number" || !payload.contacto || typeof payload.contacto !== "string" || !EMAIL_RE.test(payload.contacto)) {
			return { valid: false, expired: false, payload: null }
		}
		if (payload.contacto !== normalizeEmail(payload.contacto)) {
			return { valid: false, expired: false, payload: null }
		}

		const now = Math.floor(Date.now() / 1000)
		if (!opts?.ignoreExpiration && payload.exp < now) {
			return { valid: false, expired: true, payload }
		}

		return { valid: true, expired: false, payload }
	} catch {
		return { valid: false, expired: false, payload: null }
	}
}

export function buildTrackingEmailHtml(pedidoId: string, url: string, nombre?: string): string {
	const displayName = nombre ? `Hola ${nombre},` : "Hola,"
	return `<!doctype html>
<html lang="es">
<body style="margin:0;padding:0;background:#f8fafc;">
  <div style="max-width:480px;margin:24px auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <div style="padding:24px 24px 0 24px;">
      <div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;font-weight:600;">The Keyboard Vault</div>
      <h1 style="margin:8px 0 0 0;font-size:18px;line-height:1.3;color:#0f172a;">Tu pedido está en proceso</h1>
    </div>
    <div style="padding:16px 24px;color:#334155;font-size:14px;line-height:1.6;">
      <p style="margin:0 0 12px 0;">${displayName}</p>
      <p style="margin:0 0 12px 0;">Tu pedido <span style="font-family:ui-monospace, SFMono-Regular, Menlo, monospace;font-weight:600;color:#0f172a;">#${pedidoId.slice(0, 8)}</span> pasó a <strong>En proceso</strong>. Ya estamos preparándolo.</p>
      <p style="margin:0 0 16px 0;">Podés seguir el estado en tiempo real desde el enlace seguro de abajo. Es válido por 30 días.</p>
      <a href="${url}" style="display:inline-block;background:#111827;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600;font-size:14px;">Ver seguimiento del pedido</a>
      <p style="margin:16px 0 0 0;font-size:12px;color:#64748b;word-break:break-all;">Si el botón no funciona, copiá y pegá este enlace:<br><span style="color:#334155;">${url}</span></p>
    </div>
    <div style="padding:16px 24px;background:#f8fafc;border-top:1px solid #f1f5f9;color:#94a3b8;font-size:12px;line-height:1.5;">
      Si no esperabas este correo, podés ignorarlo. El enlace expira automáticamente.
    </div>
  </div>
</body>
</html>`
}
