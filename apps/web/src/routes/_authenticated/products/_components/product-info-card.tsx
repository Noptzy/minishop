import { RiFileTextLine } from "@remixicon/react"
import { ChartCard } from "@web/components/ui"
import { useProductDetail } from "@web/routes/_authenticated/products/_hooks"
import { DescriptionBlocks } from "@web/routes/_store/produk/_components/description-blocks"
import type { ReactElement } from "react"

export function ProductInfoCard(): ReactElement {
	const view = useProductDetail()
	const header = view.header

	return (
		<ChartCard icon={RiFileTextLine} label={view.aboutLabel}>
			<div className="break-words">
				<DescriptionBlocks blocks={view.descriptionBlocks} />
			</div>
			{header.photos.length > 0 && (
				<ul className="mt-5 grid grid-cols-4 gap-2" aria-label={view.photosLabel}>
					{header.photos.map((photo) => (
						<li
							key={photo.id}
							className="aspect-square overflow-hidden rounded-xl bg-background-primary-default shadow-card"
						>
							<img
								src={photo.url}
								alt={photo.alt}
								loading="lazy"
								className="size-full object-cover"
							/>
						</li>
					))}
				</ul>
			)}
		</ChartCard>
	)
}
