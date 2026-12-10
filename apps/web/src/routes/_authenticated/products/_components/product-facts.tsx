import type {
	TFactTone,
	TProductFact,
} from "@web/routes/_authenticated/products/_hooks/to-product-header"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

const NOTE_TONE: Record<TFactTone, string> = {
	neutral: "text-text-tertiary",
	warning: "text-status-orange-text",
	danger: "text-text-error-primary",
}

type TProductFactsProps = {
	facts: TProductFact[]
}

export function ProductFacts(props: TProductFactsProps): ReactElement {
	return (
		<dl className="grid grid-cols-2 gap-2 md:grid-cols-4">
			{props.facts.map((fact) => (
				<div
					key={fact.id}
					className="flex min-w-0 flex-col gap-0.5 rounded-2xl bg-background-primary-default px-3.5 py-3 shadow-card"
				>
					<dt className="text-body-2-regular text-text-secondary">{fact.label}</dt>
					<dd className="truncate text-title-3-semibold tabular-nums text-text-primary">
						{fact.value}
					</dd>
					<dd className={cx("text-caption-1-medium text-pretty", NOTE_TONE[fact.tone])}>
						{fact.note}
					</dd>
				</div>
			))}
		</dl>
	)
}
