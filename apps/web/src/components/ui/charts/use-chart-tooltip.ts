import { useSelector } from "@tanstack/react-store"
import { placeTip, type TChartTip } from "@web/components/ui/charts/chart-tip"
import {
	chartTooltipStore,
	hideChartTip,
	selectChartTip,
	showChartTip,
} from "@web/components/ui/charts/chart-tooltip-store"
import { type PointerEvent, useEffect, useId } from "react"

export function useChartTooltip() {
	const owner = useId()
	const placed = useSelector(chartTooltipStore, (state) => selectChartTip(state, owner))

	useEffect(() => () => hideChartTip(owner), [owner])

	const follow = (tip: TChartTip) => (event: PointerEvent<Element>) =>
		showChartTip(
			owner,
			placeTip(
				tip,
				{ x: event.clientX, y: event.clientY },
				{ width: window.innerWidth, height: window.innerHeight },
			),
		)

	return {
		placed,
		bind: (tip: TChartTip) => ({
			onPointerEnter: follow(tip),
			onPointerMove: follow(tip),
			onPointerLeave: () => hideChartTip(owner),
		}),
	}
}
