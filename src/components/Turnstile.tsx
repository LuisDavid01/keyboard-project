import { useEffect, useRef } from "react"

declare global {
	interface Window {
		turnstile?: {
			render: (el: HTMLElement, opts: Record<string, unknown>) => string
			reset: (widgetId?: string) => void
			remove: (widgetId?: string) => void
			getResponse: (widgetId?: string) => string | undefined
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
	const widgetIdRef = useRef<string | undefined>(undefined)
	const onVerifyRef = useRef(onVerify)
	const onExpireRef = useRef(onExpire)

	useEffect(() => {
		onVerifyRef.current = onVerify
	}, [onVerify])

	useEffect(() => {
		onExpireRef.current = onExpire
	}, [onExpire])

	useEffect(() => {
		if (!siteKey || !ref.current) return

		let intervalId: number | undefined
		let cancelled = false

		const tryRender = () => {
			if (cancelled) return true
			if (!window.turnstile || !ref.current) return false
			if (widgetIdRef.current) return true
			try {
				const id = window.turnstile.render(ref.current, {
					sitekey: siteKey,
					callback: (token: string) => onVerifyRef.current(token),
					"expired-callback": () => onExpireRef.current(),
					"error-callback": () => onExpireRef.current(),
				})
				widgetIdRef.current = id
			} catch {
				return false
			}
			return true
		}

		if (window.turnstile) {
			tryRender()
		} else {
			intervalId = window.setInterval(() => {
				if (tryRender() && intervalId) window.clearInterval(intervalId)
			}, 200)
		}

		return () => {
			cancelled = true
			if (intervalId) window.clearInterval(intervalId)
			const wid = widgetIdRef.current
			if (wid && window.turnstile?.remove) {
				try {
					window.turnstile.remove(wid)
				} catch {}
			}
			widgetIdRef.current = undefined
		}
	}, [siteKey])

	return <div ref={ref} />
}
