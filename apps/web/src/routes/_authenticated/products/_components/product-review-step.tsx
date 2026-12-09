import { RiArrowRightLine } from "@remixicon/react"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { TProductChange } from "@web/routes/_authenticated/products/_schema"
import type { ReactElement } from "react"

type TProductReviewStepProps = {
	changes: TProductChange[]
}

export function ProductReviewStep(props: TProductReviewStepProps): ReactElement {
	return (
		<ul className="flex flex-col gap-3">
			{props.changes.map((change) => (
				<li
					key={change.id}
					className="flex flex-col gap-2 rounded-xl border border-border-button-default bg-background-secondary-default p-3"
				>
					<Typography variant={TYPOGRAPHY_VARIANT.label}>{change.label}</Typography>
					<div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
						<Typography
							variant={TYPOGRAPHY_VARIANT.muted}
							className="min-w-0 flex-1 whitespace-pre-line break-words line-through"
						>
							{change.before === "" ? m.product_review_empty() : change.before}
						</Typography>
						<RiArrowRightLine
							className="mt-0.5 hidden size-4 shrink-0 text-foreground-icon-tertiary sm:block"
							aria-hidden
						/>
						<Typography
							variant={TYPOGRAPHY_VARIANT.label}
							className="min-w-0 flex-1 whitespace-pre-line break-words"
						>
							{change.after === "" ? m.product_review_empty() : change.after}
						</Typography>
					</div>
				</li>
			))}
		</ul>
	)
}
