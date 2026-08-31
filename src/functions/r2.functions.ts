import { createServerFn } from "@tanstack/react-start"

export const uploadProductImages = createServerFn({ method: "POST" })
	.validator((data: unknown) => {
		if (!(data instanceof FormData)) {
			throw new Error("FormData requerido")
		}
		const files = data
			.getAll("files")
			.filter((v): v is File => v instanceof File)
		if (files.length === 0) {
			throw new Error("Sin archivos para subir")
		}
		if (files.length > 20) {
			throw new Error("Máximo 20 imágenes por lote")
		}
		return { files }
	})
	.handler(async ({ data }) => {
		const { requireAdminSession } = await import("#/lib/auth-helpers.server")
		const {
			R2_PUBLIC_URL,
			ALLOWED_MIMES,
			MAX_FILE_SIZE,
			getExtension,
		} = await import("#/server/r2.server")
		const { env } = await import("cloudflare:workers")

		await requireAdminSession()

		const uploadedKeys: string[] = []
		const urls: string[] = []

		try {
			for (const file of data.files) {
				if (file.size === 0) {
					throw new Error(`${file.name}: archivo vacío`)
				}
				if (file.size > MAX_FILE_SIZE) {
					throw new Error(`${file.name}: excede el límite de 4MB`)
				}
				if (!ALLOWED_MIMES.has(file.type)) {
					throw new Error(`${file.name}: tipo no permitido (${file.type})`)
				}

				const ext = getExtension(file.name, file.type)
				const key = `products/${crypto.randomUUID()}.${ext}`
				const buffer = await file.arrayBuffer()

				await env.IMG_BUCKET.put(key, buffer, {
					httpMetadata: { contentType: file.type },
				})

				uploadedKeys.push(key)
				urls.push(`${R2_PUBLIC_URL}/${key}`)
			}
		} catch (err) {
			// rollback transaccional: borrar lo ya subido en este batch
			for (const key of uploadedKeys) {
				try {
					await env.IMG_BUCKET.delete(key)
				} catch {
					// ignorar errores de rollback
				}
			}
			throw err
		}

		return { urls }
	})
