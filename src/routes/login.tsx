import { authClient } from '#/lib/auth-client';
import { getSession } from '#/lib/auth.functions';
import { useForm } from '@tanstack/react-form';
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useState } from 'react';
import { toast } from 'sonner';
import { IconEye, IconEyeOff } from '@tabler/icons-react';
import { Button } from '#/components/ui/button';

export const Route = createFileRoute('/login')({
	beforeLoad: async ({ }) => {
		const session = await getSession();
		if (session) {
			throw redirect({ to: "/panel" });
		}
		return

	},
	component: RouteComponent,
})

interface LoginFormData {
	email: string
	password: string
}

function RouteComponent() {
	const [showPassword, setShowPassword] = useState(false)
	const [isLoading, setIsLoading] = useState(false)
	const [authError, setAuthError] = useState<string | null>(null)

	// TanStack Form
	const form = useForm({
		defaultValues: {
			email: '',
			password: '',
		},
		onSubmit: async ({ value }: { value: LoginFormData }) => {
			setIsLoading(true)
			setAuthError(null)

			try {
				await authClient.signIn.email(
					{
						email: value.email,
						password: value.password,
						callbackURL: '/panel',
					},
					{
						onSuccess: () => {
							toast.success('Acceso autorizado')
						},
						onError: (ctx) => {
							if (ctx.error.status === 403) {
								setAuthError('VERIFICACIÓN REQUERIDA: Confirme su correo electrónico')
								toast.error('Verificación de correo requerida')
								return
							}
							setAuthError('ACCESO DENEGADO: Credenciales inválidas')
							toast.error('Credenciales inválidas')
						},
					}
				)
			} catch (error) {
				setAuthError('ERROR DEL SISTEMA: Intente nuevamente')
				toast.error('Error del sistema')
			} finally {
				setIsLoading(false)
			}
		},
	})

	const handleForgotPassword = async () => {
		const emailValue = form.getFieldValue('email')

		if (!emailValue) {
			toast.error('Ingrese su correo electrónico')
			return
		}

		try {
			await authClient.requestPasswordReset({
				email: emailValue,
				redirectTo: '/resetPassword',
			})
			toast.success('Solicitud de restablecimiento enviada')
		} catch (error) {
			toast.error('Error al procesar solicitud')
		}
	}

	return (
		<div className="min-h-screen bg-background flex items-center justify-center px-4 py-8">
			<div className="w-full max-w-2xl">


				{/* Main Authentication Container */}
				<div className="border-2 border-t border-black bg-card">



					{/* Error Alert */}
					{authError && (
						<div className="border-b-2 border-black bg-destructive/10 p-4">
							<div className="font-mono text-xs font-bold text-destructive uppercase tracking-wide">
								⚠ ERROR DE AUTENTICACIÓN
							</div>
							<p className="text-sm mt-1 text-destructive font-bold">
								{authError}
							</p>
						</div>
					)}

					{/* Form */}
					<form
						onSubmit={(e) => {
							e.preventDefault()
							e.stopPropagation()
							form.handleSubmit()
						}}
						className="p-8 space-y-6"
					>
						{/* Email Field */}
						<form.Field
							name="email"
							validators={{
								onChange: ({ value }) => {
									if (!value) return 'Campo requerido'
									if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
										return 'Formato de correo inválido'
									return undefined
								},
							}}
						>
							{(field) => (
								<div className="space-y-2">
									<label
										htmlFor="email"
										className="font-mono text-xs uppercase tracking-widest font-bold"
									>
										Correo Electrónico
									</label>
									<input
										id="email"
										type="email"
										value={field.state.value}
										onChange={(e) => field.handleChange(e.target.value)}
										onBlur={field.handleBlur}
										placeholder="example@example.com"
										className="w-full border-2 border-black px-4 py-3 font-mono text-sm focus:outline-none focus:ring-0 focus:border-primary bg-background"
									/>
									{field.state.meta.errors.length > 0 && (
										<p className="text-xs text-destructive font-mono font-bold">
											ERROR: {field.state.meta.errors[0]}
										</p>
									)}
								</div>
							)}
						</form.Field>

						{/* Password Field */}
						<form.Field
							name="password"
							validators={{
								onChange: ({ value }) => {
									if (!value) return 'Campo requerido'
									if (value.length < 8)
										return 'Mínimo 8 caracteres requeridos'
									return undefined
								},
							}}
						>
							{(field) => (
								<div className="space-y-2">
									<label
										htmlFor="password"
										className=" text-xs uppercase tracking-widest font-bold"
									>
										Contraseña
									</label>
									<div className="relative">
										<input
											id="password"
											type={showPassword ? 'text' : 'password'}
											value={field.state.value}
											onChange={(e) => field.handleChange(e.target.value)}
											onBlur={field.handleBlur}
											placeholder="••••••••••••"
											className="w-full border-2 border-black px-4 py-3 pr-12 font-mono text-sm focus:outline-none focus:ring-0 focus:border-primary bg-background"
										/>
										<button
											type="button"
											onClick={() => setShowPassword(!showPassword)}
											className="absolute right-3 top-1/2 -translate-y-1/2 border-2 border-black p-1 bg-background hover:bg-muted transition-colors"
										>
											{showPassword ? (
												<IconEyeOff className="w-4 h-4" />
											) : (
												<IconEye className="w-4 h-4" />
											)}
										</button>
									</div>
									{field.state.meta.errors.length > 0 && (
										<p className="text-xs text-destructive font-mono font-bold">
											ERROR: {field.state.meta.errors[0]}
										</p>
									)}
								</div>
							)}
						</form.Field>

						{/* Forgot Password */}
						<div className="flex justify-end">
							<button
								type="button"
								onClick={handleForgotPassword}
								className="text-xs font-mono uppercase tracking-wide hover:underline font-bold"
							>
								Restablecer Contraseña →
							</button>
						</div>

						{/* Submit Button */}
						<Button
							type="submit"
							disabled={isLoading}
							className="w-full  text-sm uppercase tracking-widest py-4 "
						>
							{isLoading ? (
								<span className="flex items-center justify-center gap-2">
									<div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent animate-spin" />
									Verificando Credenciales...
								</span>
							) : (
								'Verificar Credenciales'
							)}
						</Button>
					</form>


				</div>
			</div>
		</div>
	)
}

