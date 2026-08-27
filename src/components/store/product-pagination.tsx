import { Button } from "#/components/ui/button"

interface ProductPaginationProps {
	currentPage: number
	totalItems: number
	pageSize: number | undefined
	onPageChange: (page: number) => void
	onPageSizeChange: (size: number | undefined) => void
}

function getPageNumbers(current: number, total: number): (number | "...")[] {
	if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

	const pages: (number | "...")[] = [1]

	if (current > 3) pages.push("...")

	const start = Math.max(2, current - 1)
	const end = Math.min(total - 1, current + 1)

	for (let i = start; i <= end; i++) {
		pages.push(i)
	}

	if (current < total - 2) pages.push("...")

	pages.push(total)
	return pages
}

export function ProductPagination({
	currentPage,
	totalItems,
	pageSize,
	onPageChange,
	onPageSizeChange,
}: ProductPaginationProps) {
	const totalPages = pageSize ? Math.ceil(totalItems / pageSize) : 1
	const showPagination = pageSize && totalPages > 1
	const showInfo = pageSize && totalItems > 0

	const from = pageSize ? (currentPage - 1) * pageSize + 1 : 1
	const to = pageSize ? Math.min(currentPage * pageSize, totalItems) : totalItems

	return (
		<div className="mt-8 flex flex-col items-center gap-4">
			{showInfo && (
				<p className="text-sm text-muted-foreground">
					Mostrando {from}-{to} de {totalItems} productos
				</p>
			)}

			{showPagination && (
				<div className="flex items-center gap-1">
					<Button
						variant="outline"
						size="sm"
						disabled={currentPage <= 1}
						onClick={() => onPageChange(currentPage - 1)}
					>
						‹ Anterior
					</Button>

					{getPageNumbers(currentPage, totalPages).map((page, i) =>
						page === "..." ? (
							<span key={`ellipsis-${i}`} className="px-2 text-muted-foreground">
								...
							</span>
						) : (
							<Button
								key={page}
								variant={page === currentPage ? "default" : "outline"}
								size="sm"
								onClick={() => onPageChange(page)}
							>
								{page}
							</Button>
						),
					)}

					<Button
						variant="outline"
						size="sm"
						disabled={currentPage >= totalPages}
						onClick={() => onPageChange(currentPage + 1)}
					>
						Siguiente ›
					</Button>
				</div>
			)}

			<div className="flex items-center gap-2 text-sm">
				<label htmlFor="page-size-select">Mostrar:</label>
				<select
					id="page-size-select"
					value={pageSize === undefined ? "all" : String(pageSize)}
					onChange={(e) => {
						const val = e.target.value
						onPageSizeChange(val === "all" ? undefined : Number(val))
					}}
					className="h-7 rounded-md border border-input bg-input/20 px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
				>
					<option value="12">12</option>
					<option value="32">32</option>
					<option value="all">Todos</option>
				</select>
			</div>
		</div>
	)
}
