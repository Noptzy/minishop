import { RiArrowRightUpLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { Reveal } from "@web/components/store"
import { m } from "@web/libs/paraglide"
import type { TCategoryTile } from "@web/routes/_store/_hooks/to-home"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type THomeCategoriesProps = {
	tiles: TCategoryTile[]
}

export function HomeCategories(props: THomeCategoriesProps): ReactElement {
	return (
		<div className="grid auto-rows-[11rem] grid-cols-2 gap-4 md:grid-cols-4">
			{props.tiles.map((tile, index) => (
				<Reveal
					key={tile.id}
					delay={index * 0.06}
					className={cx(
						"h-full",
						tile.isLarge && "col-span-2 row-span-2",
						tile.isWide && "col-span-2",
					)}
				>
					<Link
						to="/produk"
						search={{ page: 1, q: "", category: tile.slug, sort: "createdAt:desc" }}
						className="group relative block size-full overflow-hidden rounded-3xl bg-background-secondary-default outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
					>
						{tile.imageUrl && (
							<img
								src={tile.imageUrl}
								alt=""
								width={640}
								height={480}
								loading="lazy"
								className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
							/>
						)}
						<span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-2xl bg-background-primary-default px-4 py-3">
							<span className="text-body-medium text-text-primary">{tile.name}</span>
							<span className="flex items-center gap-1 text-caption-1-medium text-text-tertiary">
								{m.store_category_open()}
								<RiArrowRightUpLine className="size-4" aria-hidden />
							</span>
						</span>
					</Link>
				</Reveal>
			))}
		</div>
	)
}
