import { Skeleton } from "@web/components/ui/base/skeleton/skeleton"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

const ROW_WIDTHS = ["w-full", "w-11/12", "w-4/5", "w-2/3"] as const

export function ChartCardSkeleton(): ReactElement {
	return (
		<div
			aria-busy="true"
			className="flex h-full min-h-72 flex-col gap-3 rounded-3xl bg-background-secondary-default p-5"
		>
			<Skeleton className="h-4 w-32 rounded-md" />
			<Skeleton className="h-7 w-40 rounded-lg" />
			{ROW_WIDTHS.map((width) => (
				<Skeleton key={width} className={cx("h-10 rounded-xl", width)} />
			))}
			<Skeleton className="min-h-10 flex-1 rounded-xl" />
		</div>
	)
}
