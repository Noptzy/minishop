import { RiArrowRightUpLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { Reveal } from "@web/components/store"
import { m } from "@web/libs/paraglide"
import type { TCategoryTile } from "@web/routes/_store/_hooks/to-home"
import type { ReactElement } from "react"

type THomeCategoriesProps = {
	tiles: TCategoryTile[]
}

export function HomeCategories(props: THomeCategoriesProps): ReactElement {
	return (
		<ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
			{props.tiles.map((tile, index) => (
				<li key={tile.id}>
					<Reveal delay={index * 0.06}>
						<Link
							to="/produk"
							search={{ page: 1, q: "", category: tile.slug, sort: "createdAt:desc" }}
							aria-label={m.store_category_open_named({ name: tile.name })}
							className="group relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-accent-900 p-3 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:p-4"
						>
							{tile.imageUrl && (
								<img
									src={tile.imageUrl}
									alt=""
									width={640}
									height={640}
									loading="lazy"
									className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
								/>
							)}
							<span
								aria-hidden
								className="absolute inset-x-0 top-0 h-2/5 bg-linear-to-b from-accent-950/75 to-transparent"
							/>
							<span className="relative flex items-start justify-between gap-2">
								<span className="text-headline-semibold text-text-white">{tile.name}</span>
								<span
									aria-hidden
									className="grid size-8 shrink-0 place-items-center rounded-full bg-background-primary-default text-text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
								>
									<RiArrowRightUpLine className="size-4" />
								</span>
							</span>
							<span className="relative flex gap-2">
								{tile.thumbs.map((thumb) => (
									<span
										key={thumb.id}
										role="img"
										aria-label={m.store_category_thumb({ name: thumb.name })}
										className="relative aspect-square w-[calc(50%-0.25rem)] flex-none overflow-hidden rounded-2xl bg-background-primary-default"
									>
										<img
											src={thumb.imageUrl}
											alt=""
											width={160}
											height={160}
											loading="lazy"
											className="size-full object-cover"
										/>
										<span className="absolute inset-x-1.5 bottom-1.5 truncate rounded-full bg-background-primary-default px-2 py-0.5 text-center text-caption-2-medium tabular-nums text-text-primary">
											{thumb.priceLabel}
										</span>
									</span>
								))}
							</span>
						</Link>
					</Reveal>
				</li>
			))}
		</ul>
	)
}
