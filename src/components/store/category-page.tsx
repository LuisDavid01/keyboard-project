import { useCallback } from "react"
import { useNavigate } from "@tanstack/react-router"
import { useProductosPaginados } from "#/hooks/use-productos"
import { ProductFilters } from "#/components/store/product-filters"
import { ProductGrid } from "#/components/store/product-grid"
import { ProductPagination } from "#/components/store/product-pagination"

interface CategoryPageProps {
  categoryId: number
  title: string
}

function getSearchParams(): Record<string, string> {
  if (typeof window === "undefined") return {}
  return Object.fromEntries(new URLSearchParams(window.location.search))
}

export function CategoryPage({ categoryId, title }: CategoryPageProps) {
  const navigate = useNavigate()
  const sp = getSearchParams()

  const page = Number(sp.page) || 1
  const search = sp.search || ""
  const sizeParam = sp.size
  const pageSize = sizeParam === "all" ? undefined : Number(sizeParam) || 12

  const { data, isLoading } = useProductosPaginados(
    [categoryId],
    search || undefined,
    page,
    pageSize,
  )

  const products = data?.items ?? []

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const current = { ...sp, ...updates }
      const cleaned: Record<string, string> = {}
      if (current.page && current.page !== "1") cleaned.page = current.page
      if (current.search) cleaned.search = current.search
      if (current.size && current.size !== "12") cleaned.size = current.size
      navigate({ search: () => cleaned as never, replace: true })
    },
    [navigate, sp],
  )

  const handlePageChange = useCallback(
    (newPage: number) => updateParams({ page: String(newPage) }),
    [updateParams],
  )

  const handlePageSizeChange = useCallback(
    (newSize: number | undefined) =>
      updateParams({ size: newSize === undefined ? "all" : String(newSize), page: undefined }),
    [updateParams],
  )

  const handleSearchChange = useCallback(
    (value: string) => updateParams({ search: value || undefined, page: undefined }),
    [updateParams],
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">{title}</h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[220px_1fr]">
        <ProductFilters
          search={search}
          onSearchChange={handleSearchChange}
        />

        <div>
          <ProductGrid products={products} isLoading={isLoading} />
          <ProductPagination
            currentPage={page}
            totalItems={data?.total ?? 0}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </div>
      </div>
    </div>
  )
}
