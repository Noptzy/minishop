import { ChartCardSkeleton, SectionBoundary } from "@web/components/ui"
import type { tourAnchor } from "@web/libs/tour"
import { cx } from "@web/utils/cx"
import type { CSSProperties, ReactElement, ReactNode } from "react"

type TDashboardCellProps = {
	order: number
	className: string
	anchor?: ReturnType<typeof tourAnchor>
	children: ReactNode
}

export function DashboardCell(props: TDashboardCellProps): ReactElement {
	return (
		<div
			{...props.anchor}
			className={cx("dashboard-card-in min-w-0", props.className)}
			style={{ "--stagger": props.order } as CSSProperties}
		>
			<SectionBoundary
				fallback={<ChartCardSkeleton />}
				errorClassName="flex h-full items-center justify-center rounded-3xl bg-background-secondary-default p-5"
			>
				{props.children}
			</SectionBoundary>
		</div>
	)
}
