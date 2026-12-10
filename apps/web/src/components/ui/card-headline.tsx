import { cx } from "@web/utils/cx"
import type { ReactElement, ReactNode } from "react"

type TCardHeadlineProps = {
	value: string
	suffix?: string
	children?: ReactNode
	className?: string
}

export function CardHeadline(props: TCardHeadlineProps): ReactElement {
	return (
		<div className={cx("mt-1 flex min-w-0 flex-wrap items-center gap-2", props.className)}>
			<p className="min-w-0 truncate text-title-1-medium tabular-nums text-text-primary">
				{props.value}
			</p>
			{props.children}
			{props.suffix && <span className="text-body-medium text-text-secondary">{props.suffix}</span>}
		</div>
	)
}
