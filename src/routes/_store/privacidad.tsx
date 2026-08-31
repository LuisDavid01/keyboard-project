import { Card, CardContent } from '#/components/ui/card'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_store/privacidad')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div className="mx-auto max-w-6xl px-4 py-10">
		<h1 className="text-2xl font-bold">Privacidad y Condiciones</h1>
		<div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
			<div className="flex flex-col gap-6">
				<p className="">
					Creemos en principios de transparencia acerca de como manejamos tus datos, recopilamos casi nada y nos comprometemos a compartir mucho menos.
				</p>

				<Card>
					<CardContent>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div className="flex flex-col gap-1.5">
								<label className="text-xl font-medium">Información que recopilamos</label>
								<ul className="list-disc list-inside text-sm">
									<li>Dirección de correo electrónico</li>
									<li>Productos comprados dentro de la tienda</li>
									<li>Teléfono celular (Solo para contacto de envío)</li>
									<li>Dirección de envío (Unicamente para logistica)</li>
									<li>Productos guardados en el carrito</li>
								</ul>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xl font-medium">Información que no recopilamos</label>
								<ul className="list-disc list-inside text-sm">
									<li>Analiticas, datos de navegación</li>
									<li>No correos comerciales</li>
									<li>No guardamos cuentas de usuarios</li>
									<li>No almacenamos cookies</li>
								</ul>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent>
						<h2 className="text-sm font-semibold">Acerca de la información que recopilamos</h2>
						<p className='text-sm'>
							Seguimos el "minimo legal" para recopilar tus datos. Unicamente almacenamos lo absolutamente necesario
							para el funcionamiento de la plataforma:
						</p>
						<ul className="list-disc list-inside text-sm">
							<li>Tu dirección de correo electrónico</li>
							<li>Productos comprados dentro de la tienda</li>
							<li>Teléfono celular (Solo para contacto de envío)</li>
							<li>Dirección de envío (Unicamente para logistica)</li>
							<li>Los pagos se realizan 1 a 1 mediante SINPE Móvil</li>
						</ul>

					</CardContent>
				</Card>

				<Card>
					<CardContent>
						<h2 className="text-sm font-semibold">Como nosotros usamos tu información</h2>
						<p className='text-sm'>
						Tu informacion es usada para los siguientes propósitos:
						</p>

						<ul className="list-disc list-inside text-sm">
							<li>Verificar el correo electrónico con un token para que puedas validar el estado de tu envio</li>
							<li>Confirmar el envío de tus productos</li>
							<li>Notificarte sobre el envio de tus productos</li>
							<li>Manejar el envío de tus productos</li>
						</ul>
					</CardContent>
				</Card>
				
				<Card>
					<CardContent>
						<h2 className="text-sm font-semibold">Intercambio de datos</h2>
						<p className='text-sm'>
						No vendemos, rentamos, compartimos o intercambiamos tus datos con nadie.
						La unica excepción es que compartimos tu correo electrónico a Resend para el envio de el token y cloudflare para la deteccion de bots.
						<span>
						<a className="text-blue-600 underline"
						target="_blank"
						rel="noreferrer"
						href='https://www.cloudflare.com/turnstile-privacy-policy/'>Para mas informacion consultar aqui</a>
						</span>
						</p>
					</CardContent>
					</Card>
					

					<Card>
						<CardContent>
							<h2 className="text-sm font-semibold">Inteligencia artificial y web crawlers</h2>
							<p className='text-sm'>
							Nosotros activamente bloqueamos las herramientas de inteligencia artificial y web crawlers, con directivas robots.txt para prevenir la recopilación de datos de forma automatizada por empresas de inteligencia artificial.
								No usamos cualquier tipo de característica de inteligencia artificial en nuestra plataforma, tampoco entrenamos modelos de IA con datos de usuarios.
							</p>
						</CardContent>
					</Card>
			</div>

		</div>

	</div>

}
