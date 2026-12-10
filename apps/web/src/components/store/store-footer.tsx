import { Link } from "@tanstack/react-router"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

export function StoreFooter(): ReactElement {
	return (
		<footer className="border-t border-separator-border bg-background-secondary-default">
			<div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:justify-between">
				<div className="flex max-w-sm flex-col gap-3">
					<img
						src="/brand/logo.webp"
						alt={m.app_name()}
						width={120}
						height={32}
						className="h-8 w-auto self-start object-contain dark:hidden"
					/>
					<img
						src="/brand/logo-dark.webp"
						alt={m.app_name()}
						width={120}
						height={32}
						className="hidden h-8 w-auto self-start object-contain dark:block"
					/>
					<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{m.store_footer_about()}</Typography>
				</div>
				<nav aria-label={m.store_footer_nav()} className="flex flex-col gap-2">
					<Typography variant={TYPOGRAPHY_VARIANT.label}>{m.store_footer_shop()}</Typography>
					<Link
						to="/produk"
						search={{ page: 1, q: "", category: "all", sort: "createdAt:desc" }}
						className="text-body-regular text-text-secondary hover:text-text-primary hover:underline"
					>
						{m.store_footer_all_products()}
					</Link>
					<Link
						to="/produk"
						search={{ page: 1, q: "", category: "all", sort: "sold:desc" }}
						className="text-body-regular text-text-secondary hover:text-text-primary hover:underline"
					>
						{m.store_footer_best_selling()}
					</Link>
					<Link
						to="/keranjang"
						className="text-body-regular text-text-secondary hover:text-text-primary hover:underline"
					>
						{m.store_footer_cart()}
					</Link>
				</nav>
			</div>
			<div className="border-t border-separator-border">
				<div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
					<Typography variant={TYPOGRAPHY_VARIANT.caption}>{m.store_footer_copyright()}</Typography>
				</div>
			</div>
		</footer>
	)
}
