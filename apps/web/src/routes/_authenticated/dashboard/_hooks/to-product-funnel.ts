import { buildFunnelRows, type TFunnelStageView } from "@web/components/ui/charts"
import { m } from "@web/libs/paraglide"
import { FUNNEL_STAGE } from "@web/routes/_authenticated/dashboard/_constants"
import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber } from "@web/utils"
import { match } from "ts-pattern"

export type TProductFunnel = { stages: TFunnelStageView[]; isEmpty: boolean }

function stageLabel(stage: string): string {
	return match(stage)
		.with(FUNNEL_STAGE.active, () => m.dashboard_funnel_active())
		.with(FUNNEL_STAGE.available, () => m.dashboard_funnel_available())
		.with(FUNNEL_STAGE.sold, () => m.dashboard_funnel_sold())
		.with(FUNNEL_STAGE.reviewed, () => m.dashboard_funnel_reviewed())
		.otherwise(() => stage)
}

export function toProductFunnel(dashboard: TDashboard): TProductFunnel {
	const rows = buildFunnelRows(
		dashboard.funnel.map((stage) => ({ id: stage.stage, count: stage.count })),
	)

	return {
		isEmpty: (rows[0]?.count ?? 0) === 0,
		stages: rows.map((row) => ({
			id: row.id,
			label: stageLabel(row.id),
			countLabel: formatNumber(row.count),
			widthPercent: row.widthPercent,
			conversionLabel:
				row.conversionPercent === null
					? null
					: m.dashboard_funnel_conversion({ percent: `${row.conversionPercent}%` }),
		})),
	}
}
