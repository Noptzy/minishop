import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react"
import { Button, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TStorePagerProps = {
	page: number
	totalPages: number
	hasNext: boolean
	onChange: (page: number) => void
}

export function StorePager(props: TStorePagerProps): ReactElement {
	return (
		<nav aria-label={m.list_pagination()} className="flex items-center justify-center gap-3">
			<Button
				variant="secondary"
				size="small"
				leadingIcon={RiArrowLeftSLine}
				disabled={props.page <= 1}
				onClick={() => props.onChange(props.page - 1)}
			>
				{m.store_pager_previous()}
			</Button>
			<Typography variant={TYPOGRAPHY_VARIANT.paragraph} className="tabular-nums">
				{m.store_pager_status({ page: props.page, total: props.totalPages })}
			</Typography>
			<Button
				variant="secondary"
				size="small"
				trailingIcon={RiArrowRightSLine}
				disabled={!props.hasNext}
				onClick={() => props.onChange(props.page + 1)}
			>
				{m.store_pager_next()}
			</Button>
		</nav>
	)
}
