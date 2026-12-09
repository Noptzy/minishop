import { buildPaginationView } from "@web/components/ui/data-table/build-pagination-view"
import { PageNumberButtons } from "@web/components/ui/data-table/page-number-buttons"
import { PageSizeSelect } from "@web/components/ui/data-table/page-size-select"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui/typography"
import type { TPageMeta } from "@web/libs/api"
import type { TPageSize } from "@web/libs/constant"
import type { ReactElement } from "react"

type TPaginationBarProps = {
	title: string
	meta: TPageMeta
	rowCount: number
	pageSize: TPageSize
	onPageChange: (page: number) => void
	onPageSizeChange: (pageSize: TPageSize) => void
}

export function PaginationBar(props: TPaginationBarProps): ReactElement {
	const view = buildPaginationView(props.meta, props.rowCount)

	return (
		<div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
			<div className="flex min-w-0 flex-col">
				<Typography variant={TYPOGRAPHY_VARIANT.label}>{props.title}</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.caption}>{view.summary}</Typography>
			</div>
			<div className="flex flex-wrap items-center gap-3">
				<PageSizeSelect value={props.pageSize} onChange={props.onPageSizeChange} />
				<PageNumberButtons
					view={view}
					currentPage={props.meta.page}
					onPageChange={props.onPageChange}
				/>
			</div>
		</div>
	)
}
