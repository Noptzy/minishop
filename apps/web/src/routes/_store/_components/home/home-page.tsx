import { RiArrowRightLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { MovingCards, ProductCard, ProductCarousel } from "@web/components/store"
import { EmptyState } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { HomeCategories } from "@web/routes/_store/_components/home/home-categories"
import { HomeCategoryRail } from "@web/routes/_store/_components/home/home-category-rail"
import { HomeCta } from "@web/routes/_store/_components/home/home-cta"
import { HomeHero } from "@web/routes/_store/_components/home/home-hero"
import { HomeMarquee } from "@web/routes/_store/_components/home/home-marquee"
import { HomeSection } from "@web/routes/_store/_components/home/home-section"
import { useHome } from "@web/routes/_store/_hooks/use-home"
import type { ReactElement } from "react"

export function HomePage(): ReactElement {
	const view = useHome()

	return (
		<>
			{view.categoryTiles.length > 0 && <HomeCategoryRail tiles={view.categoryTiles} />}
			<HomeHero slides={view.heroSlides} />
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
			{view.marqueeWords.length > 0 && <HomeMarquee words={view.marqueeWords} />}
			{view.bestSellers.length > 0 && (
				<HomeSection
					title={m.store_best_title()}
					description={m.store_best_description()}
					action={
						<Link
							to="/produk"
							search={view.bestSellingSearch}
							className="inline-flex h-10 items-center gap-1 rounded-full bg-background-secondary-default px-4 text-body-medium text-text-primary transition-colors hover:bg-background-secondary-hover"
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
			{view.reviewCards.length > 0 && (
				<HomeSection title={m.store_reviews_title()} description={m.store_reviews_description()}>
					<MovingCards cards={view.reviewCards} label={m.store_reviews_title()} />
				</HomeSection>
			)}
			<HomeCta />
		</>
	)
}
