import { RiPriceTag3Line, RiStackLine, RiUserSmileLine } from "@remixicon/react"
import { Reveal } from "@web/components/store"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ComponentType, ReactElement } from "react"

type TBenefit = {
	id: string
	icon: ComponentType<{ className?: string }>
	title: () => string
	description: () => string
}

const BENEFITS: TBenefit[] = [
	{
		id: "price",
		icon: RiPriceTag3Line,
		title: () => m.store_benefit_price_title(),
		description: () => m.store_benefit_price_description(),
	},
	{
		id: "stock",
		icon: RiStackLine,
		title: () => m.store_benefit_stock_title(),
		description: () => m.store_benefit_stock_description(),
	},
	{
		id: "guest",
		icon: RiUserSmileLine,
		title: () => m.store_benefit_guest_title(),
		description: () => m.store_benefit_guest_description(),
	},
]

export function HomeBenefits(): ReactElement {
	return (
		<ul className="grid gap-4 md:grid-cols-3">
			{BENEFITS.map((benefit, index) => (
				<Reveal key={benefit.id} delay={index * 0.08}>
					<li className="flex h-full flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-6">
						<benefit.icon className="size-7 text-accent-600" />
						<div className="flex flex-col gap-1">
							<Typography variant={TYPOGRAPHY_VARIANT.section}>{benefit.title()}</Typography>
							<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>
								{benefit.description()}
							</Typography>
						</div>
					</li>
				</Reveal>
			))}
		</ul>
	)
}
