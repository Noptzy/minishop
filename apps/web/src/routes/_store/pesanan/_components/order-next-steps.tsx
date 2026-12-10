import { Link } from "@tanstack/react-router"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TOrderNextStepsProps = {
	steps: { id: string; title: string; text: string }[]
}

export function OrderNextSteps(props: TOrderNextStepsProps): ReactElement {
	return (
		<section className="flex flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-6">
			<Typography as="h2" variant={TYPOGRAPHY_VARIANT.section}>
				{m.store_order_next_title()}
			</Typography>
			<ol className="flex flex-col gap-4">
				{props.steps.map((step, index) => (
					<li key={step.id} className="flex gap-3">
						<span
							aria-hidden
							className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-600 text-body-2-medium tabular-nums text-text-white"
						>
							{index + 1}
						</span>
						<div className="flex min-w-0 flex-col gap-1">
							<Typography variant={TYPOGRAPHY_VARIANT.label}>{step.title}</Typography>
							<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{step.text}</Typography>
						</div>
					</li>
				))}
			</ol>
			<Link
				to="/pesanan"
				className="inline-flex h-11 items-center self-start rounded-xl border border-border-button-default px-5 text-body-medium text-text-primary hover:bg-background-secondary-hover"
			>
				{m.store_order_next_check_action()}
			</Link>
		</section>
	)
}
