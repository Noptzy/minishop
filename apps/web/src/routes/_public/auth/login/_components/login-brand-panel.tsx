import { RiBox3Line, RiHistoryLine, RiShoppingBag3Line } from "@remixicon/react"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

const BRAND_POINTS = [
	{ id: "products", icon: RiBox3Line, text: () => m.login_brand_products() },
	{ id: "orders", icon: RiShoppingBag3Line, text: () => m.login_brand_orders() },
	{ id: "audit", icon: RiHistoryLine, text: () => m.login_brand_audit() },
] as const

export function LoginBrandPanel(): ReactElement {
	return (
		<aside className="relative hidden flex-1 flex-col justify-between gap-10 overflow-hidden bg-accent-950 p-12 lg:flex">
			<img
				src="/brand/logo-dark.webp"
				alt={m.app_name()}
				width={160}
				height={40}
				className="h-10 w-auto self-start object-contain"
			/>
			<div className="flex max-w-lg flex-col gap-8">
				<div className="flex flex-col gap-3">
					<Typography as="h2" variant={TYPOGRAPHY_VARIANT.title} className="text-text-white">
						{m.login_brand_title()}
					</Typography>
					<Typography variant={TYPOGRAPHY_VARIANT.subTitle} className="text-accent-200">
						{m.login_brand_description()}
					</Typography>
				</div>
				<ul className="flex flex-col gap-4">
					{BRAND_POINTS.map((point) => (
						<li key={point.id} className="flex items-center gap-3">
							<point.icon className="size-6 shrink-0 text-accent-300" aria-hidden />
							<Typography variant={TYPOGRAPHY_VARIANT.label} className="text-text-white">
								{point.text()}
							</Typography>
						</li>
					))}
				</ul>
			</div>
			<Typography variant={TYPOGRAPHY_VARIANT.caption} className="text-accent-300">
				{m.login_brand_footer()}
			</Typography>
		</aside>
	)
}
