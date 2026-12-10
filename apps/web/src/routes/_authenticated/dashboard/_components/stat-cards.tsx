import { StatCard } from "@web/routes/_authenticated/dashboard/_components/stat-card"
import { useStatCards } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function StatCards(): ReactElement {
	const view = useStatCards()

	return (
		<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
			{view.stats.map((stat) => (
				<StatCard key={stat.id} stat={stat} />
			))}
		</div>
	)
}
