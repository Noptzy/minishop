import { RiArrowRightSLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { useStoreSearch } from "@web/components/store/use-store-search"
import { SearchField } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { toCatalogLink } from "@web/libs/storefront/catalog-link"
import type { ReactElement } from "react"

type TStoreSearchProps = {
	onSubmit: (query: string) => void
}

const SECTION_TITLE = "text-body-medium text-text-tertiary"
const TILE =
	"store-press store-ring relative block size-28 overflow-hidden rounded-2xl border border-separator-border bg-background-secondary-default outline-none"

export function StoreSearch(props: TStoreSearchProps): ReactElement {
	const view = useStoreSearch()

	return (
		<div className="group/search relative">
			<SearchField
				onKeyDown={(event) => {
					if (event.key === "Escape") view.close()
				}}
				aria-label={m.store_search_label()}
				value={view.draft}
				placeholder={m.store_search_placeholder()}
				fieldClassName="h-12 bg-background-primary-default shadow-sm ring-1 ring-inset ring-separator-border"
				onChange={view.onChange}
				onSubmit={(query) => {
					props.onSubmit(query)
					view.close()
				}}
			/>
			<div className="absolute inset-x-0 top-full z-40 hidden pt-2 group-focus-within/search:block">
				<div className="store-fade-in flex flex-col gap-5 rounded-[2rem] border border-separator-border bg-background-primary-default p-5 shadow-dropdown">
					{view.isTooShort && (
						<p role="status" className="text-body-regular text-text-secondary">
							{m.store_search_too_short()}
						</p>
					)}
					{!view.isSearching && view.recent.length > 0 && (
						<section className="flex flex-col gap-3">
							<h3 className={SECTION_TITLE}>{m.store_search_recent()}</h3>
							<ul className="store-scroll-hidden flex gap-3 overflow-x-auto">
								{view.recent.map((item) => (
									<li key={item.id} className="shrink-0">
										<Link
											to="/produk/$productId"
											params={{ productId: item.id }}
											aria-label={item.name}
											onClick={view.close}
											className={TILE}
										>
											{item.imageUrl && (
												<img
													src={item.imageUrl}
													alt=""
													width={112}
													height={112}
													loading="lazy"
													className="size-full object-cover"
												/>
											)}
											<span className="absolute start-1.5 top-1.5 rounded-full bg-accent-950/60 px-2 py-0.5 text-caption-1-medium tabular-nums text-text-white backdrop-blur-sm">
												{item.priceLabel}
											</span>
										</Link>
									</li>
								))}
							</ul>
						</section>
					)}
					{!view.isSearching && (
						<section className="flex flex-col gap-3">
							<h3 className={SECTION_TITLE}>{m.store_search_categories()}</h3>
							<ul className="flex flex-wrap gap-2">
								{view.categories.map((category) => (
									<li key={category.id}>
										<Link
											to="/produk"
											search={toCatalogLink({ category: category.slug })}
											onClick={view.close}
											className="store-press store-ring inline-flex h-10 items-center rounded-full bg-background-secondary-default px-4 text-body-medium text-text-primary outline-none hover:bg-background-secondary-hover"
										>
											{category.name}
										</Link>
									</li>
								))}
							</ul>
						</section>
					)}
					{view.isSearching && (
						<section className="flex flex-col gap-3">
							<h3 className={SECTION_TITLE}>
								{view.isLoading ? m.store_search_loading() : m.store_search_results()}
							</h3>
							{view.results.length === 0 && !view.isLoading && (
								<p className="text-body-regular text-text-secondary">
									{m.store_search_empty({ term: view.term })}
								</p>
							)}
							<ul className="flex flex-col gap-1">
								{view.results.map((card) => (
									<li key={card.id}>
										<Link
											to="/produk/$productId"
											params={{ productId: card.id }}
											onClick={view.close}
											className="store-press store-ring flex items-center gap-3 rounded-2xl p-2 outline-none hover:bg-background-secondary-hover"
										>
											<span className="size-12 shrink-0 overflow-hidden rounded-xl bg-background-secondary-default">
												{card.imageUrl && (
													<img
														src={card.imageUrl}
														alt=""
														width={48}
														height={48}
														loading="lazy"
														className="size-full object-cover"
													/>
												)}
											</span>
											<span className="min-w-0 flex-1 truncate text-body-medium text-text-primary">
												{card.name}
											</span>
											<span className="shrink-0 text-body-medium tabular-nums text-text-secondary">
												{card.priceLabel}
											</span>
										</Link>
									</li>
								))}
							</ul>
							<Link
								to="/produk"
								search={toCatalogLink({ q: view.term })}
								onClick={view.close}
								className="store-press store-ring inline-flex h-11 items-center justify-center gap-1 rounded-full bg-background-secondary-default px-5 text-body-semibold text-text-primary outline-none hover:bg-background-secondary-hover"
							>
								{m.store_search_see_all({ term: view.term })}
								<RiArrowRightSLine className="size-5" aria-hidden />
							</Link>
						</section>
					)}
				</div>
			</div>
		</div>
	)
}
