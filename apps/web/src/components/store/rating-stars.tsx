import { RiStarFill, RiStarLine } from "@remixicon/react"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TRatingStarsProps = {
	value: number | null
	label: string
	size?: "sm" | "md" | "lg"
}

const STARS = [1, 2, 3, 4, 5] as const
const FULL_SCORE = 5

const SIZE_CLASS = { sm: "size-3.5", md: "size-4", lg: "size-6" } as const

export function ratingPercent(value: number | null): number {
	if (value === null || !Number.isFinite(value)) return 0
	return Math.min(100, Math.max(0, (value / FULL_SCORE) * 100))
}

export function RatingStars(props: TRatingStarsProps): ReactElement {
	const size = SIZE_CLASS[props.size ?? "md"]

	return (
		<span role="img" aria-label={props.label} className="relative inline-flex w-fit shrink-0">
			<span className="flex text-foreground-icon-tertiary" aria-hidden>
				{STARS.map((star) => (
					<RiStarLine key={star} className={cx(size, "shrink-0")} />
				))}
			</span>
			<span
				className="absolute inset-y-0 start-0 flex overflow-hidden text-yellow-500"
				style={{ width: `${ratingPercent(props.value)}%` }}
				aria-hidden
			>
				{STARS.map((star) => (
					<RiStarFill key={star} className={cx(size, "shrink-0")} />
				))}
			</span>
		</span>
	)
}
