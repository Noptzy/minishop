export type TFunnelInput = { id: string; count: number }

export type TFunnelRow = {
	id: string
	count: number
	widthPercent: number
	conversionPercent: number | null
}

const MIN_VISIBLE_WIDTH = 6
const FULL_WIDTH = 100

export function buildFunnelRows(stages: TFunnelInput[]): TFunnelRow[] {
	const first = stages[0]?.count ?? 0

	return stages.map((stage, index) => {
		const previous = stages[index - 1]?.count ?? 0
		const share = first > 0 ? (stage.count / first) * FULL_WIDTH : 0

		return {
			id: stage.id,
			count: stage.count,
			widthPercent: stage.count > 0 ? Math.max(MIN_VISIBLE_WIDTH, share) : 0,
			conversionPercent:
				index === 0 || previous === 0 ? null : Math.round((stage.count / previous) * FULL_WIDTH),
		}
	})
}
