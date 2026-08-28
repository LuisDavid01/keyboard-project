import { useEffect, useRef } from "react"

declare global {
	interface Window {
		turnstile?: {
			render: (el: HTMLElement, opts: Record<string, unknown>) => string
			reset: (widgetId?: string) => void
			remove: (widgetId?: string) => void
		}
	}
}

type Props = {
	siteKey: string
	onVerify: (token: string) => void
	onExpire: () => void
}

export function Turnstile({ siteKey, onVerify, onExpire }: Props) {
	const ref = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (!siteKey || !ref.current) return

		const el = ref.current
		// Evita render duplicado en strict mode / HMR
		if ((el as any)._turnstileRendered) return

		const tryRender = () => {
			if (!window.turnstile || !ref.current) return false
			if ((ref.current as any)._turnstileRendered) return true
			window.turnstile.render(ref.current, {
				sitekey: siteKey,
				callback: (token: string) => onVerify(token),
				"expired-callback": () => onExpire(),
				"error-callback": () => onExpire(),
			})
			;(ref.current as any)._turnstileRendered = true
			return true
		}

		if (window.turnstile) {
			tryRender()
			return
		}
		// script es async defer en __root.tsx, puede no estar aún
		const id = window.setInterval(() => {
			if (tryRender()) window.clearInterval(id)
		}, 200)
		return () => window.clearInterval(id)
	}, [siteKey, onVerify, onExpire])

	return <div ref={ref} />
}
