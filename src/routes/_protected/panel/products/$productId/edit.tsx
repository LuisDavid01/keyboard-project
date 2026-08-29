import { createFileRoute } from "@tanstack/react-router"
import { ProductEditor } from "#/components/products/product-editor"

export const Route = createFileRoute("/_protected/panel/products/$productId/edit")({
	component: RouteComponent,
})

function RouteComponent() {
	const { productId } = Route.useParams()
	return <ProductEditor isEditing productId={Number(productId)} />
}
