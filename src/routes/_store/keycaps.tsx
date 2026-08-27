import { createFileRoute } from "@tanstack/react-router"
import { CategoryPage } from "#/components/store/category-page"

export const Route = createFileRoute("/_store/keycaps")({
  component: () => <CategoryPage categoryId={2} title="Teclas" />,
})
