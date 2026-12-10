import { RiApps2Fill } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { useIsStuck } from "@web/components/store/use-is-stuck"
import { m } from "@web/libs/paraglide"
import type { TCategoryTile } from "@web/routes/_store/_hooks/to-home"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

type THomeCategoryRailProps = {
	tiles: TCategoryTile[]
}

const PILL =
	"store-press store-ring flex h-12 shrink-0 items-center gap-3 rounded-full pe-4 ps-1.5 text-body-medium text-text-primary outline-none hover:bg-background-secondary-hover"

export function HomeCategoryRail(props: THomeCategoryRailProps): ReactElement {
	const view = useIsStuck()

	return (
		<>
			<div ref={view.sentinel} aria-hidden className="h-px" />
			<nav
				aria-label={m.store_rail_label()}
				className={cx(
					"sticky top-20 z-20 border-b bg-background-full transition-colors duration-150",
					view.isStuck ? "border-separator-border" : "border-transparent",
				)}
			>
				<ul className="store-scroll-hidden mx-auto flex max-w-7xl gap-1 overflow-x-auto p-1 px-4 sm:px-6">
					<li className="shrink-0">
						<Link
							to="/produk"
							search={{ page: 1, q: "", category: "all", sort: "createdAt:desc" }}
							className={PILL}
						>
							<span className="grid size-9 place-items-center rounded-full bg-accent-600 text-text-white">
								<RiApps2Fill className="size-5" aria-hidden />
							</span>
							{m.store_rail_all()}
						</Link>
					</li>
					{props.tiles.map((tile) => (
						<li key={tile.id} className="shrink-0">
							<Link
								to="/produk"
								search={{ page: 1, q: "", category: tile.slug, sort: "createdAt:desc" }}
								className={PILL}
							>
								<span className="size-9 shrink-0 overflow-hidden rounded-full bg-background-tertiary-default">
									{tile.imageUrl && (
										<img
											src={tile.imageUrl}
											alt=""
											width={36}
											height={36}
											loading="lazy"
											className="size-full object-cover"
										/>
									)}
								</span>
								{tile.name}
							</Link>
						</li>
					))}
				</ul>
			</nav>
		</>
	)
}
