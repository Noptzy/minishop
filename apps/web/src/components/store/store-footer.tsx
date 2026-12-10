import { Link } from "@tanstack/react-router"
import { useStoreFooter } from "@web/components/store/use-store-footer"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

const LINK_CLASS =
	"w-fit rounded-md text-body-regular text-text-secondary outline-none hover:text-text-primary hover:underline focus-visible:ring-2 focus-visible:ring-border-focus-ring"

export function StoreFooter(): ReactElement {
	const view = useStoreFooter()

	return (
		<footer className="mt-16 rounded-t-[2rem] bg-background-secondary-default">
			<div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.6fr_1fr_1fr]">
				<div className="flex max-w-sm flex-col gap-4">
					<img
						src="/brand/logo.webp"
						alt={m.app_name()}
						width={120}
						height={32}
						className="h-9 w-auto self-start object-contain dark:hidden"
					/>
					<img
						src="/brand/logo-dark.webp"
						alt={m.app_name()}
						width={120}
						height={32}
						className="hidden h-9 w-auto self-start object-contain dark:block"
					/>
					<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{m.store_footer_about()}</Typography>
				</div>
				<nav aria-label={m.store_footer_nav()} className="flex flex-col gap-3">
					<Typography variant={TYPOGRAPHY_VARIANT.label}>{m.store_footer_shop()}</Typography>
					<Link
						to="/produk"
						search={{ page: 1, q: "", category: "all", sort: "createdAt:desc" }}
						className={LINK_CLASS}
					>
						{m.store_footer_all_products()}
					</Link>
					<Link
						to="/produk"
						search={{ page: 1, q: "", category: "all", sort: "sold:desc" }}
						className={LINK_CLASS}
					>
						{m.store_footer_best_selling()}
					</Link>
					<Link to="/keranjang" className={LINK_CLASS}>
						{m.store_footer_cart()}
					</Link>
					<Link to="/pesanan" className={LINK_CLASS}>
						{m.store_footer_lookup()}
					</Link>
				</nav>
				{view.categories.length > 0 && (
					<nav aria-label={m.store_footer_categories()} className="flex flex-col gap-3">
						<Typography variant={TYPOGRAPHY_VARIANT.label}>
							{m.store_footer_categories()}
						</Typography>
						{view.categories.map((category) => (
							<Link
								key={category.id}
								to="/produk"
								search={{ page: 1, q: "", category: category.slug, sort: "createdAt:desc" }}
								className={LINK_CLASS}
							>
								{category.name}
							</Link>
						))}
					</nav>
				)}
			</div>
			<div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
				<Typography variant={TYPOGRAPHY_VARIANT.caption}>{m.store_footer_copyright()}</Typography>
			</div>
		</footer>
	)
}
