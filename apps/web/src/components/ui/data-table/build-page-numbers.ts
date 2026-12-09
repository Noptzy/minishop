export const PAGE_GAP = "gap" as const

export type TPageNumberItem = number | typeof PAGE_GAP

const ALL_PAGES_VISIBLE_LIMIT = 4
const LEADING_PAGES = 2
const TRAILING_PAGES = 2

function rangeOfPages(totalPages: number): number[] {
	return Array.from({ length: totalPages }, (_, index) => index + 1)
}

function visiblePages(page: number, totalPages: number): number[] {
	const leading = rangeOfPages(LEADING_PAGES)
	const trailing = rangeOfPages(TRAILING_PAGES).map(
		(offset) => totalPages - TRAILING_PAGES + offset,
	)
	const unique = new Set([...leading, ...trailing, page])

	return [...unique].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b)
}

export function buildPageNumbers(page: number, totalPages: number): TPageNumberItem[] {
	if (totalPages <= 0) return []
	if (totalPages <= ALL_PAGES_VISIBLE_LIMIT) return rangeOfPages(totalPages)

	const items: TPageNumberItem[] = []
	const visible = visiblePages(page, totalPages)

	visible.forEach((value, index) => {
		const previous = visible[index - 1]
		if (previous !== undefined && value - previous > 1) items.push(PAGE_GAP)
		items.push(value)
	})

	return items
}
