import { RiArrowRightSLine, RiBox3Line, RiHistoryLine, RiShoppingBag3Line } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { ListCard, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ComponentType, ReactElement } from "react"

type TQuickAction = {
	id: string
	to: "/products" | "/orders" | "/audit"
	icon: ComponentType<{ className?: string }>
	title: () => string
	description: () => string
}

const ACTIONS: TQuickAction[] = [
	{
		id: "products",
		to: "/products",
		icon: RiBox3Line,
		title: () => m.dashboard_action_products(),
		description: () => m.dashboard_action_products_description(),
	},
	{
		id: "orders",
		to: "/orders",
		icon: RiShoppingBag3Line,
		title: () => m.dashboard_action_orders(),
		description: () => m.dashboard_action_orders_description(),
	},
	{
		id: "audit",
		to: "/audit",
		icon: RiHistoryLine,
		title: () => m.dashboard_action_audit(),
		description: () => m.dashboard_action_audit_description(),
	},
]

export function QuickActionsCard(): ReactElement {
	return (
		<ListCard title={m.dashboard_actions_title()} description={m.dashboard_actions_description()}>
			<ul className="divide-y divide-separator-border">
				{ACTIONS.map((action) => (
					<li key={action.id}>
						<Link
							to={action.to}
							className="flex items-center gap-3 px-4 py-3 outline-none hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
						>
							<span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent-100 text-accent-700 dark:bg-accent-900 dark:text-accent-200">
								<action.icon className="size-5" />
							</span>
							<span className="flex min-w-0 flex-1 flex-col">
								<Typography variant={TYPOGRAPHY_VARIANT.label}>{action.title()}</Typography>
								<Typography variant={TYPOGRAPHY_VARIANT.caption}>{action.description()}</Typography>
							</span>
							<RiArrowRightSLine
								className="size-5 shrink-0 text-foreground-icon-tertiary"
								aria-hidden
							/>
						</Link>
					</li>
				))}
			</ul>
		</ListCard>
	)
}
