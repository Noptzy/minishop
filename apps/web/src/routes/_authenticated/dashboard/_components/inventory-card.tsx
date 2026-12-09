import { RiAlertLine, RiBox3Line, RiStackLine } from "@remixicon/react"
import { ListCard, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { RingChart, toneFill } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { useInventory } from "@web/routes/_authenticated/dashboard/_hooks"
import { cx } from "@web/utils"
import type { ReactElement } from "react"

export function InventoryCard(): ReactElement {
	const view = useInventory()

	return (
		<ListCard
			title={m.dashboard_inventory_title()}
			description={view.totalLabel}
			icon={RiStackLine}
		>
			<div className="flex flex-col gap-4 p-4">
				<RingChart segments={view.segments} label={view.barLabel}>
					<Typography variant={TYPOGRAPHY_VARIANT.section} className="tabular-nums">
						{view.healthyPercentLabel}
					</Typography>
					<Typography variant={TYPOGRAPHY_VARIANT.caption}>{view.healthyCaption}</Typography>
				</RingChart>
				<ul className="flex flex-col gap-2">
					{view.legend.map((item) => (
						<li key={item.id} className="flex items-center gap-3">
							<span className={cx("size-3 shrink-0 rounded-sm", toneFill(item.tone))} aria-hidden />
							<Typography variant={TYPOGRAPHY_VARIANT.paragraph} className="min-w-0 flex-1">
								{item.label}
							</Typography>
							<Typography variant={TYPOGRAPHY_VARIANT.label} className="tabular-nums">
								{item.countLabel}
							</Typography>
						</li>
					))}
				</ul>
			</div>
			<ul className="divide-y divide-separator-border border-t border-separator-border">
				{view.lowItems.length === 0 && (
					<li className="px-4 py-3">
						<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{view.allGoodTitle}</Typography>
					</li>
				)}
				{view.lowItems.map((item) => (
					<li key={item.id} className="flex items-center gap-3 px-4 py-3">
						<RiBox3Line className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
						<Typography variant={TYPOGRAPHY_VARIANT.label} className="min-w-0 flex-1 truncate">
							{item.name}
						</Typography>
						<span className="flex shrink-0 items-center gap-1 text-body-medium tabular-nums text-text-error-primary">
							<RiAlertLine className="size-4" aria-hidden />
							{item.stockLabel}
						</span>
					</li>
				))}
			</ul>
		</ListCard>
	)
}
