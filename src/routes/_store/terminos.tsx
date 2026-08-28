import { Card, CardContent } from '#/components/ui/card'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_store/terminos')({
	component: RouteComponent,
})

function RouteComponent() {
	return <div className="mx-auto max-w-6xl px-4 py-10">
		<h1 className="text-2xl font-bold">Terminos de Servicio</h1>
		<div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
			<div className="flex flex-col gap-6">
				<p className="">
					Politicas claras para articulos en stock, pre ordenes, group buys, envíos y reembolsos. Creemos en transparencia acerca de lo que debes esperar de nosotros.

				</p>

				<Card>
					<CardContent>
						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<div className="flex flex-col gap-1.5">
								<label className="text-xl font-medium">Lo que deberias saber</label>
								<ul className="list-disc list-inside text-sm">
									<li>Los envíos en stock y pre ordenes son rembolsables (hasta el tiempo limite de la pre orden)</li>
									<li>Pre ordenes y group buys toman tiempo para ser enviados</li>
									<li>Los group buys son hechos usando tu dinero, no son elegibles para un reembolso</li>
								</ul>
							</div>
							<div className="flex flex-col gap-1.5">
								<label className="text-xl font-medium">Nuestros compromisos</label>
								<ul className="list-disc list-inside text-sm">
									<li>Garantia del 100% por los productos enviados</li>
									<li>Soporte 1 a 1 para clientes</li>
									<li>Transparencia con envios y precios</li>
									<li>Ayudaremos con envios o articulos defectuosos</li>
									<li>Cualquier cambio de precio sera reembolsado hacia ti</li>								</ul>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card id='reembolsos'>
					<CardContent>
						<h2 className="text-sm font-semibold">Reembolsos</h2>
						<p className='text-sm'>
							Unicamente es aplicable el reembolso en los siguientes casos:
						</p>
						<ul className="list-disc list-inside text-sm">
							<li>Si es una pre orden, sera aplicable al terminar la fecha limite de la pre orden</li>
							<li>Es un articulo comprado en stock qque presenta defectos durante envio nacional</li>
							<li>Si el group buy fue cancelado por cualquier motivo</li>
						</ul>

					</CardContent>
				</Card>

				<Card>
					<CardContent>
						<h2 className="text-sm font-semibold">Compras por medio de Group buys</h2>
						<p className='text-sm font-semibold'>
							Las compras por medio de group buys no aplican a la politica de reembolsos ya que cada compra es un pedido personalizado usando tu dinero para financiar la orden del group buy, ten cuidado antes de comprar ya que las comprar de group buys son finales. Aun asi estamos dispuestos a ayudarte en los siguientes casos:
						</p>

						<ul className="list-disc list-inside text-sm">
							<li>Artículos rotos o defectuosos durante envío internacional</li>
							<li>Producto con defectuosos</li>
							<li>Envios erróneos</li>
							<li>Artículos faltantes</li>
							<li>PCBs no funcionales o electronicos</li>
							<li>Artículos con defectos de calidad</li>

						</ul>
					</CardContent>
				</Card>

				<Card id='envio'>
					<CardContent>
						<h2 className="text-sm font-semibold">Envio y entrega</h2>
						<p className='text-sm'>
							El envío de productos tiene dos modalidades, todos los productos en stock tienen precio fijo y se entregan por medio de Correos Costa Rica, los pre ordenes y group buys toman mas tiempo ya que son envios internacionales
							hacia nuestros clientes que dependen del proveedor de envío. Los group buys toman significativamente mas tiempo que los pre ordenes ya que su proceso de manufactura empieza luego que el periodo del group buy termine.
							Todos nuestros productos que son enviados tienen garantia del 100% del valor del producto, esto te protege en caso de que tu producto sufra defectos durante el envío.
						</p>
					</CardContent>
				</Card>


				<Card>
					<CardContent>
						<h2 className="text-sm font-semibold">Comunicacion por Email o telefono</h2>
						<p className='text-sm'>
							Unicamente te enviaremos mensajes por telefono es para confirmar tu pedido y para contactarte con cualquier duda que tengas. El correo electrónico
							recibiras unicamente para el seguimiento de tu pedido o group buys en las que participas.
						</p>
					</CardContent>
				</Card>

				<p className='text-sm'>
					Si usas The Keyboard Vault para comprar productos de otras tiendas, debes seguir las polticas de privacidad de esa tienda.
					Nos reservamos el derecho de mantener al dia estos terminos de servicio en cualquier momento y actualizarlos según sea necesario en esta pagina.
					Creemos firmemente en la resolución de problemas y la transparencia con los clientes, por lo tanto si tienes alguna duda o problema con nuestra plataforma, no dudes en contactarnos.
				</p>
			</div>

		</div>

	</div>
}
