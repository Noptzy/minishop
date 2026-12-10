import { RiArrowRightLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { ProductCard, ProductCarousel, Reveal } from "@web/components/store"
import { m } from "@web/libs/paraglide"
import type { TProductCard } from "@web/libs/storefront"
import type { TShelves } from "@web/routes/_store/produk/_hooks/to-catalog-showcase"
import type { ReactElement } from "react"

type TCatalogShelvesProps = {
	shelves: TShelves
}

type TShelfProps = {
	title: string
	sort: "sold:desc" | "createdAt:desc"
	cards: TProductCard[]
}

function Shelf(props: TShelfProps): ReactElement | null {
	if (props.cards.length === 0) return null

	return (
		<section className="min-w-0 rounded-[2rem] border border-separator-border bg-background-primary-default p-6 shadow-sm">
			<header className="mb-4 flex items-center justify-between gap-3">
				<h2 className="text-title-1-semibold tracking-tight text-text-primary">{props.title}</h2>
				<Link
					to="/produk"
					search={{ page: 1, q: "", category: "all", sort: props.sort }}
					aria-label={`${m.store_see_all()}: ${props.title}`}
					className="store-press store-ring grid size-10 place-items-center rounded-full bg-background-secondary-default text-text-primary outline-none hover:bg-background-secondary-hover"
				>
					<RiArrowRightLine className="size-5" aria-hidden />
				</Link>
			</header>
			<ProductCarousel label={props.title}>
				{props.cards.map((card) => (
					<ProductCard key={card.id} card={card} />
				))}
			</ProductCarousel>
		</section>
	)
}

export function CatalogShelves(props: TCatalogShelvesProps): ReactElement | null {
	if (props.shelves.best.length === 0 && props.shelves.newest.length === 0) return null

	return (
		<Reveal className="grid gap-6 xl:grid-cols-2">
			<Shelf title={m.store_shelf_best()} sort="sold:desc" cards={props.shelves.best} />
			<Shelf title={m.store_shelf_newest()} sort="createdAt:desc" cards={props.shelves.newest} />
		</Reveal>
	)
}
