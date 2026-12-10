import { RiFileList3Line, RiShoppingCartFill, RiUserLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { StoreSearch } from "@web/components/store/store-search"
import { useStoreHeader } from "@web/components/store/use-store-header"
import { ThemeIconButton } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

const NAV_CLASS =
	"store-press store-ring rounded-full px-3 py-2 text-body-medium text-text-secondary outline-none hover:text-text-primary"

const SIGN_IN_CLASS =
	"store-press store-ring inline-flex h-10 w-10 items-center justify-center gap-1.5 rounded-full bg-background-primary-default text-body-semibold text-text-primary shadow-sm outline-none ring-1 ring-inset ring-separator-border hover:bg-background-secondary-hover sm:w-auto sm:px-4"

const CART_CLASS =
	"store-press store-ring inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-body-semibold outline-none"

export function StoreHeader(): ReactElement {
	const view = useStoreHeader()

	return (
		<header className="sticky top-0 z-30 bg-background-full">
			<div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 md:grid md:grid-cols-[1fr_minmax(0,30rem)_1fr]">
				<div className="flex items-center gap-4">
					<Link
						to="/"
						aria-label={m.store_home_label()}
						className="store-ring shrink-0 rounded-lg outline-none"
					>
						<img
							src="/brand/logo.webp"
							alt={m.app_name()}
							width={120}
							height={32}
							className="h-9 w-auto object-contain dark:hidden"
						/>
						<img
							src="/brand/logo-dark.webp"
							alt={m.app_name()}
							width={120}
							height={32}
							className="hidden h-9 w-auto object-contain dark:block"
						/>
					</Link>
					<nav aria-label={m.store_nav_label()} className="hidden items-center lg:flex">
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
						<Link
							to="/pesanan"
							className={NAV_CLASS}
							activeProps={{ className: "text-text-primary" }}
						>
							{m.store_nav_lookup()}
						</Link>
					</nav>
				</div>
				<div className="hidden md:block">
					<StoreSearch onSubmit={view.search} />
				</div>
				<div className="flex items-center justify-self-end gap-2">
					<ThemeIconButton />
					<Link
						to="/pesanan"
						aria-label={m.store_nav_lookup()}
						className={cx(SIGN_IN_CLASS, "lg:hidden")}
					>
						<RiFileList3Line className="size-5 sm:hidden" aria-hidden />
						<span className="hidden sm:inline">{m.store_nav_lookup()}</span>
					</Link>
					<Link to="/auth/login" aria-label={view.signInLabel} className={SIGN_IN_CLASS}>
						<RiUserLine className="size-5 sm:hidden" aria-hidden />
						<span className="hidden sm:inline">{view.signInLabel}</span>
					</Link>
					<Link
						to="/keranjang"
						aria-label={view.cartLabel}
						className={cx(
							CART_CLASS,
							view.cartCount > 0
								? "bg-accent-600 px-4 text-text-white hover:bg-accent-700"
								: "w-10 bg-background-primary-default text-text-primary shadow-sm ring-1 ring-inset ring-separator-border hover:bg-background-secondary-hover",
						)}
					>
						<RiShoppingCartFill className="size-5" aria-hidden />
						{view.cartCount > 0 && <span className="tabular-nums">{view.cartCount}</span>}
					</Link>
				</div>
			</div>
		</header>
	)
}
