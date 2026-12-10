import { RiStarFill, RiStarLine } from "@remixicon/react"
import { RATING_LEVELS } from "@web/routes/_authenticated/products/_constants"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type TStarRowProps = {
	filled: number
	label: string
	className?: string
}

export function StarRow(props: TStarRowProps): ReactElement {
	return (
		<span
			className={cx("flex items-center text-chart-8", props.className)}
			role="img"
			aria-label={props.label}
		>
			{[...RATING_LEVELS]
				.reverse()
				.map((level) =>
					level <= props.filled ? (
						<RiStarFill key={level} className="size-4" aria-hidden />
					) : (
						<RiStarLine key={level} className="size-4" aria-hidden />
					),
				)}
		</span>
	)
}
