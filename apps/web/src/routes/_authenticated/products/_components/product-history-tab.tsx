import { RiHistoryLine } from "@remixicon/react"
import { CardEmpty, ChartCard } from "@web/components/ui"
import { DashboardCell } from "@web/routes/_authenticated/dashboard/_components/dashboard-cell"
import type { TChangeTone } from "@web/routes/_authenticated/dashboard/_hooks/to-recent"
import { ProductLoadMore } from "@web/routes/_authenticated/products/_components/product-load-more"
import { useProductHistory } from "@web/routes/_authenticated/products/_hooks"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

const TONE: Record<TChangeTone, string> = {
	info: "bg-notification-information-background text-notification-information-foreground",
	success: "bg-notification-success-background text-notification-success-foreground",
	accent: "bg-status-purple-background text-status-purple-text",
	neutral: "bg-badge-neutral-background text-text-secondary",
	danger: "bg-notification-error-background text-notification-error-foreground",
}

function ProductHistoryCard(): ReactElement {
	const view = useProductHistory()

	return (
		<ChartCard icon={RiHistoryLine} label={view.title} caption={view.caption}>
			{view.rows.length === 0 && <CardEmpty description={view.emptyDescription} />}
			{view.rows.length > 0 && (
				<ol className="flex flex-col rounded-2xl bg-background-primary-default p-4 shadow-card">
					{view.rows.map((change, index) => (
						<li key={change.id} className="relative flex gap-3 pb-5 last:pb-0">
							{index < view.rows.length - 1 && (
								<span
									aria-hidden
									className="absolute top-9 bottom-1 start-4 w-px bg-separator-border"
								/>
							)}
							<span
								className={cx(
									"flex size-8 shrink-0 items-center justify-center rounded-full",
									TONE[change.tone],
								)}
							>
								<change.icon className="size-4" aria-hidden />
							</span>
							<span className="flex min-w-0 flex-1 flex-col pt-0.5">
								<span className="flex flex-wrap items-baseline justify-between gap-x-3">
									<span className="text-body-medium text-text-primary">{change.title}</span>
									<span className="text-caption-1-regular tabular-nums text-text-secondary">
										{change.timeLabel}
									</span>
								</span>
								{change.detail !== "" && (
									<span className="text-body-2-regular break-words text-text-secondary">
										{change.detail}
									</span>
								)}
							</span>
						</li>
					))}
				</ol>
			)}
			<ProductLoadMore
				hasMore={view.hasMore}
				isLoading={view.isLoadingMore}
				label={view.loadMoreLabel}
				onLoad={view.loadMore}
			/>
		</ChartCard>
	)
}

export function ProductHistoryTab(): ReactElement {
	return (
		<DashboardCell order={0} className="w-full">
			<ProductHistoryCard />
		</DashboardCell>
	)
}
