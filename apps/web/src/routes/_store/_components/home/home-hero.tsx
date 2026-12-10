import { RiArrowRightLine, RiCheckLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { Reveal } from "@web/components/store"
import { ProductMeta } from "@web/components/store/product-meta"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { TProductCard } from "@web/libs/storefront"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type THomeHeroProps = {
	cards: TProductCard[]
}

const POSITIONS = [
	"col-span-1 row-span-2",
	"col-span-1 row-span-1",
	"col-span-1 row-span-1",
] as const

function HeroTile(props: { card: TProductCard; className: string; isLead: boolean }): ReactElement {
	return (
		<Link
			to="/produk/$productId"
			params={{ productId: props.card.id }}
			className={cx(
				"group flex min-h-0 flex-col overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
				props.className,
			)}
		>
			<div className="relative min-h-0 flex-1 overflow-hidden bg-background-secondary-default">
				{props.card.imageUrl && (
					<img
						src={props.card.imageUrl}
						alt=""
						width={640}
						height={800}
						loading={props.isLead ? "eager" : "lazy"}
						className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
					/>
				)}
			</div>
			<div className="flex flex-col gap-1 p-4">
				<Typography variant={TYPOGRAPHY_VARIANT.label} className="line-clamp-1">
					{props.card.name}
				</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.section} className="tabular-nums">
					{props.card.priceLabel}
				</Typography>
				{props.isLead && <ProductMeta card={props.card} />}
			</div>
		</Link>
	)
}

export function HomeHero(props: THomeHeroProps): ReactElement {
	return (
		<section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:py-20">
			<div className="flex flex-col gap-6">
				<Reveal>
					<Typography
						as="h1"
						variant={TYPOGRAPHY_VARIANT.title}
						className="text-4xl leading-tight sm:text-5xl sm:leading-[1.1]"
					>
						{m.store_hero_title()}
					</Typography>
				</Reveal>
				<Reveal delay={0.08}>
					<Typography variant={TYPOGRAPHY_VARIANT.subTitle} className="max-w-xl text-lg">
						{m.store_hero_subtitle()}
					</Typography>
				</Reveal>
				<Reveal delay={0.16} className="flex flex-wrap items-center gap-3">
					<Link
						to="/produk"
						search={{ page: 1, q: "", category: "all", sort: "createdAt:desc" }}
						className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent-600 px-5 text-body-medium text-text-white outline-none transition-colors hover:bg-accent-700 focus-visible:ring-2 focus-visible:ring-border-focus-ring"
					>
						{m.store_hero_cta()}
						<RiArrowRightLine className="size-5" aria-hidden />
					</Link>
					<Link
						to="/produk"
						search={{ page: 1, q: "", category: "all", sort: "sold:desc" }}
						className="inline-flex h-11 items-center rounded-xl border border-border-button-default px-5 text-body-medium text-text-primary outline-none transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
					>
						{m.store_hero_secondary()}
					</Link>
				</Reveal>
				<Reveal delay={0.24}>
					<ul className="flex flex-col gap-2">
						{[
							m.store_hero_point_guest(),
							m.store_hero_point_stock(),
							m.store_hero_point_order(),
						].map((point) => (
							<li key={point} className="flex items-center gap-2">
								<RiCheckLine className="size-5 shrink-0 text-accent-600" aria-hidden />
								<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{point}</Typography>
							</li>
						))}
					</ul>
				</Reveal>
			</div>
			<Reveal delay={0.12}>
				<div className="grid h-[34rem] grid-cols-2 grid-rows-2 gap-4">
					{props.cards.map((card, index) => (
						<HeroTile
							key={card.id}
							card={card}
							isLead={index === 0}
							className={POSITIONS[index] ?? POSITIONS[1]}
						/>
					))}
				</div>
			</Reveal>
		</section>
	)
}
