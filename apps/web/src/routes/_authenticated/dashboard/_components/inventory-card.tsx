import { RiStackLine } from "@remixicon/react"
import { CardEmpty, CardHeadline, ChartCard } from "@web/components/ui"
import { RingChart, toneFill } from "@web/components/ui/charts"
import { useInventory } from "@web/routes/_authenticated/dashboard/_hooks"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export function InventoryCard(): ReactElement {
	const view = useInventory()

	return (
		<ChartCard
			icon={RiStackLine}
			label={view.title}
			caption={view.caption}
			headline={<CardHeadline value={view.headline} suffix={view.suffix} />}
		>
			{view.isEmpty && <CardEmpty description={view.emptyDescription} />}
			{!view.isEmpty && (
				<div className="flex flex-1 items-center gap-5">
					<RingChart segments={view.segments} label={view.chartLabel} />
					<ul className="flex min-w-0 flex-1 flex-col gap-2">
						{view.legend.map((item) => (
							<li
								key={item.id}
								className="flex items-center gap-2.5 rounded-xl bg-background-primary-default px-3 py-2 shadow-card"
							>
								<span
									className={cx("size-2.5 shrink-0 rounded-full", toneFill(item.tone))}
									aria-hidden
								/>
								<span className="flex min-w-0 flex-1 flex-col">
									<span className="truncate text-body-medium text-text-primary">{item.label}</span>
									<span className="truncate text-caption-1-regular text-text-secondary">
										{item.note}
									</span>
								</span>
								<span className="text-headline-semibold tabular-nums text-text-primary">
									{item.countLabel}
								</span>
							</li>
						))}
					</ul>
				</div>
			)}
		</ChartCard>
	)
}
