import { createFileRoute } from "@tanstack/react-router"
import { CategoryPage } from "#/components/store/category-page"

export const Route = createFileRoute("/_store/accesorios")({
  component: () => <CategoryPage categoryId={4} title="Accesorios" />,
})
