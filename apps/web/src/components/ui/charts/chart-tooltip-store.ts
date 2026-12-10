import { createStore } from "@tanstack/react-store"
import type { TPlacedTip } from "@web/components/ui/charts/chart-tip"

type TTooltipState = { owner: string; placed: TPlacedTip } | null

export const chartTooltipStore = createStore<TTooltipState>(null)

export function showChartTip(owner: string, placed: TPlacedTip): void {
	chartTooltipStore.setState(() => ({ owner, placed }))
}

export function hideChartTip(owner: string): void {
	chartTooltipStore.setState((state) => (state?.owner === owner ? null : state))
}

export function selectChartTip(state: TTooltipState, owner: string): TPlacedTip | null {
	return state !== null && state.owner === owner ? state.placed : null
}
