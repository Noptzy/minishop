import { RiShieldUserLine, RiShoppingBag3Line } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { useStoreHeader } from "@web/components/store/use-store-header"
import { Button, ButtonLink, Counter, SearchField, ThemeToggle } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

const NAV_CLASS =
	"rounded-lg px-3 py-2 text-body-medium text-text-secondary outline-none transition-colors hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring"

export function StoreHeader(): ReactElement {
	const view = useStoreHeader()

	return (
		<header className="sticky top-0 z-30 border-b border-separator-border bg-background-full">
			<div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
				<Link
					to="/"
					aria-label={m.store_home_label()}
					className="shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
				>
					<img
						src="/brand/logo.webp"
						alt={m.app_name()}
						width={120}
						height={32}
						className="h-8 w-auto object-contain dark:hidden"
					/>
					<img
						src="/brand/logo-dark.webp"
						alt={m.app_name()}
						width={120}
						height={32}
						className="hidden h-8 w-auto object-contain dark:block"
					/>
				</Link>
				<nav aria-label={m.store_nav_label()} className="hidden items-center gap-1 md:flex">
					<Link
						to="/"
						className={NAV_CLASS}
						activeOptions={{ exact: true }}
						activeProps={{ className: "text-text-primary" }}
					>
						{m.store_nav_home()}
					</Link>
					<Link
						to="/produk"
						search={{ page: 1, q: "", category: "all", sort: "createdAt:desc" }}
						className={NAV_CLASS}
						activeProps={{ className: "text-text-primary" }}
					>
						{m.store_nav_products()}
					</Link>
				</nav>
				<div className="ms-auto hidden w-full max-w-xs md:block">
					<SearchField
						aria-label={m.store_search_label()}
						placeholder={m.store_search_placeholder()}
						shape="rounded"
						size="small"
						onSubmit={view.search}
					/>
				</div>
				<div className="ms-auto flex items-center gap-2 md:ms-0">
					<ThemeToggle appearance="segmented" size="small" />
					<ButtonLink
						href={view.adminHref}
						variant="ghost"
						size="small"
						leadingIcon={RiShieldUserLine}
					>
						{view.adminLabel}
					</ButtonLink>
					<Link
						to="/keranjang"
						aria-label={view.cartLabel}
						className="relative outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring rounded-lg"
					>
						<Button
							variant="primary"
							size="small"
							iconOnly
							leadingIcon={RiShoppingBag3Line}
							aria-label={view.cartLabel}
							tabIndex={-1}
						/>
						{view.cartCount > 0 && (
							<span className="absolute -end-1.5 -top-1.5">
								<Counter>{view.cartCount}</Counter>
							</span>
						)}
					</Link>
				</div>
			</div>
		</header>
	)
}
