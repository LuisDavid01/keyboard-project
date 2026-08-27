import { createFileRoute } from "@tanstack/react-router"
import { CategoryPage } from "#/components/store/category-page"

export const Route = createFileRoute("/_store/teclados")({
  component: () => <CategoryPage categoryId={1} title="Teclados" />,
})
