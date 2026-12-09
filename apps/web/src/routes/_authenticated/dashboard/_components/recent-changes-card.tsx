import { RiHistoryLine } from "@remixicon/react"
import { EmptyState, ListCard, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { useRecentChanges } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function RecentChangesCard(): ReactElement {
	const view = useRecentChanges()

	return (
		<ListCard
			title={m.dashboard_changes_title()}
			description={m.dashboard_changes_description()}
			icon={RiHistoryLine}
		>
			{view.changes.length === 0 && <EmptyState title={view.emptyTitle} />}
			<ul className="divide-y divide-separator-border">
				{view.changes.map((change) => (
					<li key={change.id} className="flex items-center gap-3 px-4 py-3">
						<change.icon className="size-5 shrink-0 text-foreground-icon-secondary" />
						<span className="flex min-w-0 flex-col">
							<Typography variant={TYPOGRAPHY_VARIANT.label}>{change.title}</Typography>
							<Typography variant={TYPOGRAPHY_VARIANT.caption}>{change.subtitle}</Typography>
						</span>
					</li>
				))}
			</ul>
		</ListCard>
	)
}
