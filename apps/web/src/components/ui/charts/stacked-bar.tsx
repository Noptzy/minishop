import type { ReactElement } from "react"

export type TStackedTone = "primary" | "muted" | "danger"
export type TStackedSegment = { id: string; value: number; tone: TStackedTone }

const TONE_FILL: Record<TStackedTone, string> = {
	primary: "bg-accent-600",
	muted: "bg-accent-300",
	danger: "bg-text-error-primary",
}

export function toneFill(tone: TStackedTone): string {
	return TONE_FILL[tone]
}

type TStackedBarProps = {
	segments: TStackedSegment[]
	label: string
}

export function StackedBar(props: TStackedBarProps): ReactElement {
	const total = props.segments.reduce((sum, segment) => sum + Math.max(0, segment.value), 0)

	return (
		<div
			className="flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-background-tertiary-default"
			role="img"
			aria-label={props.label}
		>
			{props.segments
				.filter((segment) => segment.value > 0)
				.map((segment) => (
					<div
						key={segment.id}
						className={TONE_FILL[segment.tone]}
						style={{ width: `${(segment.value / total) * 100}%` }}
					/>
				))}
		</div>
	)
}
