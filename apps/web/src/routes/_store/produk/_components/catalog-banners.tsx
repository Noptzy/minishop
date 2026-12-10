import { RiArrowRightLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { Reveal } from "@web/components/store"
import type { TCategoryBanner } from "@web/routes/_store/produk/_hooks/to-catalog-showcase"
import type { ReactElement } from "react"

type TCatalogBannersProps = {
	banners: TCategoryBanner[]
}

export function CatalogBanners(props: TCatalogBannersProps): ReactElement | null {
	if (props.banners.length === 0) return null

	return (
		<ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
			{props.banners.map((banner, index) => (
				<li key={banner.id}>
					<Reveal delay={index * 0.08}>
						<Link
							to="/produk"
							search={{ page: 1, q: "", category: banner.slug, sort: "createdAt:desc" }}
							className="store-press store-ring group relative block aspect-[4/3] overflow-hidden rounded-3xl bg-accent-950 outline-none"
						>
							{banner.imageUrl && (
								<img
									src={banner.imageUrl}
									alt=""
									width={640}
									height={480}
									loading="lazy"
									className="absolute inset-0 size-full object-cover object-right transition-transform duration-500 ease-out group-hover:scale-[1.05]"
								/>
							)}
							<div
								aria-hidden
								className="absolute inset-0 bg-linear-to-t from-accent-950/85 via-accent-950/20 to-transparent"
							/>
							<div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
								<div className="flex min-w-0 flex-col text-text-white">
									<span className="truncate text-title-2-semibold">{banner.name}</span>
									<span className="text-caption-1-medium text-accent-100">{banner.countLabel}</span>
								</div>
								<span className="grid size-9 shrink-0 place-items-center rounded-full bg-background-primary-default text-text-primary transition-transform duration-150 group-hover:translate-x-0.5">
									<RiArrowRightLine className="size-5" aria-hidden />
								</span>
							</div>
						</Link>
					</Reveal>
				</li>
			))}
		</ul>
	)
}
