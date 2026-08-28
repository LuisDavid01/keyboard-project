import { Link } from "@tanstack/react-router"
import { Button } from "#/components/ui/button"

export function NotFound() {
	return (
		<main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
			<h1 className="text-2xl font-bold">Página no encontrada</h1>
			<p className="mt-2 text-sm text-muted-foreground">La ruta no existe o fue movida.</p>
			<Button asChild className="mt-6">
				<Link to="/">Volver al inicio</Link>
			</Button>
		</main>
	)
}
