import { env } from "cloudflare:workers"

export const R2_PUBLIC_URL = "https://img.thekeyboardvault.com"

export const ALLOWED_MIMES = new Set([
	"image/jpeg",
	"image/png",
	"image/webp",
	"image/avif",
	"image/gif",
])

export const MAX_FILE_SIZE = 4 * 1024 * 1024 // 4MB

export function getExtension(fileName: string, mimeType: string): string {
	const fromName = fileName.includes(".")
		? fileName.split(".").pop()!
		: mimeType.split("/")[1] ?? "jpg"
	const safe = fromName.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5)
	return safe || "jpg"
}

export function isR2ImageUrl(url: string): boolean {
	return url.startsWith(`${R2_PUBLIC_URL}/`)
}

/** Borra una imagen del bucket R2 si la URL pertenece al dominio público. */
export async function deleteR2ImageByUrl(url: string): Promise<void> {
	if (!isR2ImageUrl(url)) return
	const key = url.slice(R2_PUBLIC_URL.length + 1)
	if (!key) return
	try {
		await env.IMG_BUCKET.delete(key)
	} catch {
		// no bloquear la operación principal si falla el borrado
	}
}
