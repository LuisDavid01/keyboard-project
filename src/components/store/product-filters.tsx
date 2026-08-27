import { useCallback, useRef, useEffect } from "react"
import { Input } from "#/components/ui/input"

interface ProductFiltersProps {
  search: string
  onSearchChange: (value: string) => void
}

export function ProductFilters({ search, onSearchChange }: ProductFiltersProps) {
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(() => {
        onSearchChange(value)
      }, 300)
    },
    [onSearchChange],
  )

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  return (
    <aside className="flex flex-col gap-6">
      <div>
        <label htmlFor="product-search" className="mb-1.5 block text-sm font-medium">
          Buscar
        </label>
        <Input
          id="product-search"
          type="text"
          placeholder="Buscar producto..."
          defaultValue={search}
          onChange={handleSearchChange}
        />
      </div>
    </aside>
  )
}
