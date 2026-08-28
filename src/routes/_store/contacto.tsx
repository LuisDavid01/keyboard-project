import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_store/contacto')({
	component: RouteComponent,
})

function RouteComponent() {
	return <div className="mx-auto max-w-6xl px-4 py-10">
		<h1 className="text-2xl font-bold">Contacto</h1>
		<div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_380px]">
			<div className="flex flex-col gap-6">
				<h2 className="text-sm font-semibold">Información general</h2>
				<p className="text-sm text-muted-foreground">
					Correo electrónico: luisdavid01@proton.me

				</p>
				<p className="text-sm text-muted-foreground">
					Teléfono: +506 8758-1964
				</p>
			</div>

			<div className="lg:sticky lg:top-24 lg:self-start">
				<div className="lg:sticky lg:top-24 lg:self-start">
				</div>
			</div>
		</div>

	</div>
}
