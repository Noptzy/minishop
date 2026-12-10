import { TOUR_TARGET, tourAnchor } from "@web/libs/tour"
import { RangeSwitch } from "@web/routes/_authenticated/dashboard/_components/range-switch"
import { useDashboardHeader } from "@web/routes/_authenticated/dashboard/_hooks/use-dashboard-header"
import type { ReactElement } from "react"

export function DashboardHeader(): ReactElement {
	const view = useDashboardHeader()

	return (
		<header className="flex flex-wrap items-end justify-between gap-4 pt-2 pb-5">
			<div className="min-w-0">
				<p className="text-body-2-medium text-text-secondary">{view.date}</p>
				<h1 className="mt-1 text-title-1-medium text-text-primary">{view.title}</h1>
				<p className="mt-1 max-w-2xl text-body-regular text-text-secondary">
					{view.lead} <strong className="font-medium text-text-primary">{view.range}</strong>
					{view.tail}
				</p>
			</div>
			<span {...tourAnchor(TOUR_TARGET.range)} className="inline-flex">
				<RangeSwitch />
			</span>
		</header>
	)
}
