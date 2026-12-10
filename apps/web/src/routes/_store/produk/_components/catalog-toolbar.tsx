import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { SortSelect } from "@web/components/ui/data-table"
import { useCatalog } from "@web/routes/_store/produk/_hooks/use-catalog"
import type { ReactElement } from "react"

const PILL_SURFACE =
	"bg-background-primary-default shadow-sm ring-1 ring-inset ring-separator-border"

export function CatalogToolbar(): ReactElement {
	const view = useCatalog()

	return (
		<div className="flex flex-wrap items-center justify-between gap-3">
			<Typography variant={TYPOGRAPHY_VARIANT.caption} className="tabular-nums">
				{view.resultLabel}
			</Typography>
			<SortSelect
				options={view.sortOptions}
				value={view.sortValue}
				onChange={view.selectSort}
				triggerClassName={`rounded-full ${PILL_SURFACE}`}
			/>
		</div>
	)
}
