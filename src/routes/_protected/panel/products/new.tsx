import { createFileRoute } from "@tanstack/react-router"
import { ProductEditor } from "#/components/products/product-editor"

export const Route = createFileRoute("/_protected/panel/products/new")({
	component: RouteComponent,
})

function RouteComponent() {
	return <ProductEditor isEditing={false} />
}
