import type { TPlacedTip } from "@web/components/ui/charts/chart-tip"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"
import { createPortal } from "react-dom"

type TChartTooltipProps = { placed: TPlacedTip | null }

export function ChartTooltip(props: TChartTooltipProps): ReactElement | null {
	if (props.placed === null) return null

	return createPortal(
		<div
			role="tooltip"
			className={cx(
				"pointer-events-none fixed z-120 flex min-w-32 max-w-60 flex-col gap-0.5 rounded-lg border border-border-button-default bg-background-primary-default px-3 py-2 shadow-dropdown",
				props.placed.flipX && "-translate-x-full",
				props.placed.flipY && "-translate-y-full",
			)}
			style={{ left: props.placed.left, top: props.placed.top }}
		>
			<span className="text-caption-1-regular text-text-tertiary">{props.placed.title}</span>
			<span className="text-body-medium tabular-nums text-text-primary">{props.placed.value}</span>
		</div>,
		document.body,
	)
}
