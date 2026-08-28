import { getRequestHeaders } from "@tanstack/react-start/server"
import { auth } from "@/lib/auth"

export async function tryAdminSession(): Promise<null | Awaited<ReturnType<typeof auth.api.getSession>>> {
	try {
		const headers = getRequestHeaders()
		const session = await auth.api.getSession({ headers })
		if (session?.user?.role === "admin") return session
		return null
	} catch {
		return null
	}
}

export async function requireAdminSession(): Promise<NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>> {
	const headers = getRequestHeaders()
	const session = await auth.api.getSession({ headers })
	if (!session) throw new Error("Unauthorized")
	if (session.user.role !== "admin") throw new Error("Unauthorized")
	return session
}
