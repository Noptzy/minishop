import { ProductCard, ProductCarousel } from "@web/components/store"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { useRelatedProducts } from "@web/routes/_store/produk/_hooks"
import type { ReactElement } from "react"

export function RelatedProducts(): ReactElement {
	const view = useRelatedProducts()

	return (
		<>
			{view.cards.length > 0 && (
				<section className="flex flex-col gap-6">
					<Typography as="h2" variant={TYPOGRAPHY_VARIANT.title}>
						{view.title}
					</Typography>
					<ProductCarousel label={view.title}>
						{view.cards.map((card) => (
							<ProductCard key={card.id} card={card} />
						))}
					</ProductCarousel>
				</section>
			)}
		</>
	)
}
