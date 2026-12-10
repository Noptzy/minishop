import { ProductCard } from "@web/components/store/product-card"
import type { TProductCard } from "@web/libs/storefront"
import type { ReactElement } from "react"

type TProductGridProps = {
	cards: TProductCard[]
}

export function ProductGrid(props: TProductGridProps): ReactElement {
	return (
		<div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
			{props.cards.map((card) => (
				<ProductCard key={card.id} card={card} />
			))}
		</div>
	)
}
