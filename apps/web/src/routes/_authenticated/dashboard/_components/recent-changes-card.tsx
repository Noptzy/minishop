import { RiArrowRightSLine, RiHistoryLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { useRecentChanges } from "@web/routes/_authenticated/dashboard/_hooks"
import type { TChangeTone } from "@web/routes/_authenticated/dashboard/_hooks/to-recent"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

const TONE: Record<TChangeTone, string> = {
	info: "bg-notification-information-background text-notification-information-foreground",
	success: "bg-notification-success-background text-notification-success-foreground",
	accent: "bg-status-purple-background text-status-purple-text",
	neutral: "bg-badge-neutral-background text-text-secondary",
	danger: "bg-notification-error-background text-notification-error-foreground",
}

export function RecentChangesCard(): ReactElement {
	const view = useRecentChanges()

	return (
		<ChartCard
			icon={RiHistoryLine}
			label={view.title}
			caption={view.caption}
			headline={<CardHeadline value={view.headline} />}
			aside={
				<Link
					to="/audit"
					className="flex h-8 shrink-0 items-center gap-1 rounded-lg px-2.5 text-body-2-medium text-button-ghost-foreground outline-none transition-colors duration-150 hover:bg-button-ghost-background focus-visible:ring-2 focus-visible:ring-border-focus-ring"
				>
					{view.allLabel}
					<RiArrowRightSLine className="size-4" aria-hidden />
				</Link>
			}
		>
			{view.changes.length === 0 && <CardEmpty description={view.emptyDescription} />}
			{view.changes.length > 0 && (
				<ol className="flex flex-1 flex-col">
					{view.changes.map((change, index) => (
						<li key={change.id} className="relative flex gap-3 pb-4 last:pb-0">
							{index < view.changes.length - 1 && (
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
								<span className="flex items-baseline justify-between gap-2">
									<span className="truncate text-body-medium text-text-primary">
										{change.title}
									</span>
									<span className="shrink-0 text-caption-1-regular tabular-nums text-text-secondary">
										{change.time}
									</span>
								</span>
								<span className="truncate text-body-2-regular text-text-secondary">
									{change.detail}
								</span>
							</span>
						</li>
					))}
				</ol>
			)}
		</ChartCard>
	)
}
