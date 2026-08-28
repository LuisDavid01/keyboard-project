import './style.css'
import { useState, useCallback, useRef, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Turnstile } from '#/components/Turnstile'
import { subscribeNewsletter } from '#/functions/newsletter.functions'

export function Newsletter() {
	const [email, setEmail] = useState('')
	const [token, setToken] = useState<string | null>(null)
	const [showTurnstile, setShowTurnstile] = useState(false)
	const [status, setStatus] = useState<'idle' | 'success' | 'duplicate'>('idle')
	const emailRef = useRef(email)
	useEffect(() => { emailRef.current = email }, [email])

	const m = useMutation({
		mutationFn: (data: { email: string; turnstileToken: string }) =>
			subscribeNewsletter({ data }),
	})

	const doSubscribe = useCallback(
		(tok: string, mail: string) => {
			setStatus('idle')
			m.mutate(
				{ email: mail, turnstileToken: tok },
				{
					onSuccess: () => {
						setStatus('success')
						toast.success('¡Gracias! Ya estás en la comunidad The Keyboard Vault')
						setEmail('')
						setToken(null)
						setShowTurnstile(false)
						window.turnstile?.reset()
					},
					onError: (err: any) => {
						if (err?.message === 'DUPLICATE_EMAIL') {
							setStatus('duplicate')
							toast('✨ Ya estás suscrito', {
								description: 'Ese correo ya está en nuestra lista — ¡gracias por seguir con The Keyboard Vault!',
								duration: 4000,
							})
						} else {
							toast.error(err?.message ?? 'No se pudo suscribir')
						}
						setToken(null)
						setShowTurnstile(false)
						window.turnstile?.reset()
					},
				},
			)
		},
		[m],
	)

	const handleVerify = useCallback(
		(t: string) => {
			setToken(t)
			// auto-envía cuando el challenge se resuelve (modo manejado)
			const mail = emailRef.current.trim()
			if (mail && showTurnstile) {
				doSubscribe(t, mail)
			}
		},
		[showTurnstile, doSubscribe],
	)

	const handleExpire = useCallback(() => setToken(null), [])

	const onSubmit = (e: React.FormEvent) => {
		e.preventDefault()
		if (!email.trim()) {
			toast.error('Ingresá tu email')
			return
		}
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
			toast.error('Email inválido')
			return
		}
		// Si ya hay token válido, enviar directo
		if (token) {
			doSubscribe(token, email.trim())
			return
		}
		// Mostrar challenge bajo demanda
		setStatus('idle')
		setShowTurnstile(true)
	}

	return (
		<section className="newsletter">
			<div className="newsletter-inner">
				<div className="newsletter-text">
					<h2 className="newsletter-title">Unete a la comunidad The Keyboard Vault</h2>
					<p className="newsletter-desc">Sé el primero en conocer nuevos lanzamientos, group buys y ofertas exclusivas.</p>
				</div>
				<div className="newsletter-action">
					<form className="newsletter-form" onSubmit={onSubmit}>
						<input
							type="email"
							placeholder="Tu email"
							className="newsletter-input"
							required
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							disabled={m.isPending}
						/>
						<button type="submit" className="newsletter-btn" disabled={m.isPending}>
							{m.isPending ? 'Enviando...' : 'Suscribirme'}
						</button>
					</form>
					{showTurnstile && (
						<div className="newsletter-turnstile">
							<Turnstile
								siteKey={import.meta.env.VITE_TURNSTILE_KEY as string}
								onVerify={handleVerify}
								onExpire={handleExpire}
							/>
						</div>
					)}
					{status === 'success' && (
						<div className="newsletter-message newsletter-message--success">
							<span className="newsletter-message-icon">✓</span> ¡Listo! Te guardamos en la lista. Te avisaremos de los próximos group buys.
						</div>
					)}
					{status === 'duplicate' && (
						<div className="newsletter-message newsletter-message--duplicate">
							<span className="newsletter-message-icon">✨</span> Ya estás suscrito con ese correo — ¡gracias por seguir en la comunidad The Keyboard Vault!
						</div>
					)}
				</div>
			</div>
		</section>
	)
}
