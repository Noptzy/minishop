import { Link } from "@tanstack/react-router"
import { Reveal } from "@web/components/store"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

export function HomeCta(): ReactElement {
	return (
		<section className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6">
			<Reveal>
				<div className="flex flex-col items-start gap-6 rounded-[2rem] bg-accent-950 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
					<div className="flex max-w-xl flex-col gap-2">
						<Typography as="h2" variant={TYPOGRAPHY_VARIANT.title} className="text-text-white">
							{m.store_cta_title()}
						</Typography>
						<Typography variant={TYPOGRAPHY_VARIANT.subTitle} className="text-accent-200">
							{m.store_cta_description()}
						</Typography>
					</div>
					<Link
						to="/produk"
						search={{ page: 1, q: "", category: "all", sort: "createdAt:desc" }}
						className="inline-flex h-12 shrink-0 items-center rounded-full bg-background-primary-default px-6 text-body-medium text-text-primary outline-none transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
					>
						{m.store_hero_cta()}
					</Link>
				</div>
			</Reveal>
		</section>
	)
}
