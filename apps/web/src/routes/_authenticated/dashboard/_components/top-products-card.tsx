import { RiTrophyLine } from "@remixicon/react"
import { EmptyState, ListCard } from "@web/components/ui"
import { BarList } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { useTopProducts } from "@web/routes/_authenticated/dashboard/_hooks"
import type { ReactElement } from "react"

export function TopProductsCard(): ReactElement {
	const view = useTopProducts()

	return (
		<ListCard
			title={m.dashboard_top_title()}
			description={m.dashboard_top_description()}
			icon={RiTrophyLine}
		>
			{view.rows.length === 0 && <EmptyState title={view.emptyTitle} />}
			{view.rows.length > 0 && (
				<div className="p-4">
					<BarList rows={view.rows} />
				</div>
			)}
		</ListCard>
	)
}
