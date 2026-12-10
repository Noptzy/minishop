import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

export type TDeltaDirection = "up" | "down" | "flat" | "new"

type TDeltaChipProps = {
	direction: TDeltaDirection
	label: string
}

const TONE: Record<TDeltaDirection, string> = {
	up: "bg-status-lime-background text-status-lime-text",
	down: "bg-status-rose-background text-status-rose-text",
	flat: "bg-badge-neutral-background text-text-secondary",
	new: "bg-badge-new-background text-badge-new-text",
}

export function DeltaChip(props: TDeltaChipProps): ReactElement {
	return (
		<span
			className={cx(
				"inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-caption-1-medium tabular-nums",
				TONE[props.direction],
			)}
		>
			{props.label}
		</span>
	)
}
