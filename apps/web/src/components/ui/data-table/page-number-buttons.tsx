import { RiArrowLeftSLine, RiArrowRightSLine } from "@remixicon/react"
import { Button } from "@web/components/ui/base/buttons/button"
import type { TPaginationView } from "@web/components/ui/data-table/build-pagination-view"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TPageNumberButtonsProps = {
	view: TPaginationView
	currentPage: number
	onPageChange: (page: number) => void
}

export function PageNumberButtons(props: TPageNumberButtonsProps): ReactElement {
	return (
		<nav aria-label={m.list_pagination()} className="flex items-center gap-1">
			<Button
				variant="secondary"
				size="small"
				iconOnly
				leadingIcon={RiArrowLeftSLine}
				aria-label={m.list_previous_page()}
				disabled={!props.view.canGoPrevious}
				onClick={() => props.onPageChange(props.currentPage - 1)}
			/>
			{props.view.items.map((item) =>
				item.kind === "gap" ? (
					<span key={item.key} aria-hidden className="px-1 text-body-regular text-text-tertiary">
						…
					</span>
				) : (
					<Button
						key={item.key}
						variant={item.isCurrent ? "primary" : "ghost"}
						size="small"
						aria-current={item.isCurrent ? "page" : undefined}
						aria-label={m.list_go_to_page({ page: item.page })}
						onClick={() => props.onPageChange(item.page)}
					>
						{item.label}
					</Button>
				),
			)}
			<Button
				variant="secondary"
				size="small"
				iconOnly
				leadingIcon={RiArrowRightSLine}
				aria-label={m.list_next_page()}
				disabled={!props.view.canGoNext}
				onClick={() => props.onPageChange(props.currentPage + 1)}
			/>
		</nav>
	)
}
