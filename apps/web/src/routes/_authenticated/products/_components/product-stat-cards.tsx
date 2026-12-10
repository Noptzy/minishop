import { StatCard } from "@web/routes/_authenticated/dashboard/_components/stat-card"
import { useProductStats } from "@web/routes/_authenticated/products/_hooks"
import type { ReactElement } from "react"

export function ProductStatCards(): ReactElement {
	const view = useProductStats()

	return (
		<>
			{view.stats.map((stat, index) => (
				<StatCard key={stat.id} stat={stat} order={index} />
			))}
		</>
	)
}
