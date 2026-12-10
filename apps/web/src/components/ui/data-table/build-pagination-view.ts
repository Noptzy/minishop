import { buildPageNumbers, PAGE_GAP } from "@web/components/ui/data-table/build-page-numbers"
import type { TPageMeta } from "@web/libs/api"
import { m } from "@web/libs/paraglide"

export type TPaginationItem =
	| { kind: "page"; key: string; page: number; label: string; isCurrent: boolean }
	| { kind: "gap"; key: string }

export type TPaginationView = {
	items: TPaginationItem[]
	canGoPrevious: boolean
	canGoNext: boolean
	summary: string
}

const OFFSET_ROW_CAP = 10_000

function isReachable(page: number, pageSize: number): boolean {
	return (page - 1) * pageSize < OFFSET_ROW_CAP
}

function pageLabel(page: number, meta: TPageMeta): string {
	const isLastKnown = page === meta.totalPages && !meta.isTotalExact
	return isLastKnown ? `${page}+` : String(page)
}

export function buildPaginationView(meta: TPageMeta, rowCount: number): TPaginationView {
	const items: TPaginationItem[] = buildPageNumbers(meta.page, meta.totalPages).map(
		(item, index) =>
			item === PAGE_GAP
				? { kind: "gap", key: `gap-${index}` }
				: {
						kind: "page",
						key: `page-${item}`,
						page: item,
						label: pageLabel(item, meta),
						isCurrent: item === meta.page,
					},
	)

	const pageText = pageLabel(meta.totalPages, meta)

	return {
		items,
		canGoPrevious: meta.page > 1,
		canGoNext: meta.page < meta.totalPages && isReachable(meta.page + 1, meta.pageSize),
		summary: m.list_page_summary({ page: meta.page, totalPages: pageText, rowCount }),
	}
}
