import { RiArrowRightLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { MovingCards, ProductCard, ProductCarousel } from "@web/components/store"
import { EmptyState } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { HomeBenefits } from "@web/routes/_store/_components/home/home-benefits"
import { HomeCategories } from "@web/routes/_store/_components/home/home-categories"
import { HomeCta } from "@web/routes/_store/_components/home/home-cta"
import { HomeHero } from "@web/routes/_store/_components/home/home-hero"
import { HomeSection } from "@web/routes/_store/_components/home/home-section"
import { useHome } from "@web/routes/_store/_hooks/use-home"
import type { ReactElement } from "react"

export function HomePage(): ReactElement {
	const view = useHome()

	return (
		<>
			<HomeHero cards={view.heroCards} />
			{!view.hasProducts && (
				<EmptyState title={m.store_empty_title()} description={m.store_empty_description()} />
			)}
			{view.categoryTiles.length > 0 && (
				<HomeSection
					title={m.store_categories_title()}
					description={m.store_categories_description()}
				>
					<HomeCategories tiles={view.categoryTiles} />
				</HomeSection>
			)}
			{view.bestSellers.length > 0 && (
				<HomeSection
					title={m.store_best_title()}
					description={m.store_best_description()}
					action={
						<Link
							to="/produk"
							search={view.bestSellingSearch}
							className="inline-flex items-center gap-1 text-body-medium text-accent-700 hover:underline dark:text-accent-300"
						>
							{m.store_see_all()}
							<RiArrowRightLine className="size-4" aria-hidden />
						</Link>
					}
				>
					<ProductCarousel label={m.store_best_title()}>
						{view.bestSellers.map((card) => (
							<ProductCard key={card.id} card={card} />
						))}
					</ProductCarousel>
				</HomeSection>
			)}
			<HomeSection title={m.store_benefits_title()}>
				<HomeBenefits />
			</HomeSection>
			{view.reviewCards.length > 0 && (
				<HomeSection title={m.store_reviews_title()} description={m.store_reviews_description()}>
					<MovingCards cards={view.reviewCards} label={m.store_reviews_title()} />
				</HomeSection>
			)}
			<HomeCta />
		</>
	)
}
