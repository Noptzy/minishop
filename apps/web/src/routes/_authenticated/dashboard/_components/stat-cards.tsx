import { StatCard } from "@web/routes/_authenticated/dashboard/_components/stat-card"
import { useStatCards } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function StatCards(): ReactElement {
	const view = useStatCards()

	return (
		<>
			{view.stats.map((stat, index) => (
				<StatCard key={stat.id} stat={stat} order={index} />
			))}
		</>
	)
}
