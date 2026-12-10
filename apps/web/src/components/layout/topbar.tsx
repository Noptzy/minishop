import { RiAddLine, RiMenuLine, RiStore2Line } from "@remixicon/react"
import { Breadcrumbs } from "@web/components/layout/breadcrumbs"
import { useTopbar } from "@web/components/layout/use-topbar"
import { Guard, ThemeIconButton } from "@web/components/ui"
import { buttonStyles } from "@web/components/ui/base/buttons/button"
import { PERMISSIONS } from "@web/libs/auth"
import { TOUR_TARGET, tourAnchor } from "@web/libs/tour"
import { cx } from "@web/utils/cx"
import type { ReactElement } from "react"

const SQUARE =
	"flex size-9 shrink-0 items-center justify-center rounded-xl border border-border-button-default bg-background-primary-default text-foreground-icon-primary shadow-card outline-none transition-colors duration-150 hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"

export function Topbar(): ReactElement {
	const view = useTopbar()
	const ToggleIcon = view.toggleIcon

	return (
		<header className="flex h-16 shrink-0 items-center gap-3 bg-background-full px-4 lg:px-6">
			<button
				type="button"
				onClick={view.openMobileNav}
				aria-label={view.openMenuLabel}
				className={cx(SQUARE, "lg:hidden")}
			>
				<RiMenuLine className="size-5" aria-hidden />
			</button>
			{view.isCollapsed && (
				<button
					type="button"
					onClick={view.toggle}
					aria-label={view.toggleLabel}
					className="hidden size-9 shrink-0 items-center justify-center rounded-xl text-foreground-icon-secondary outline-none transition-colors duration-150 hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring lg:flex"
				>
					<ToggleIcon className="size-[18px]" aria-hidden />
				</button>
			)}
			<div className="min-w-0 flex-1">
				<Breadcrumbs />
			</div>
			<div className="flex shrink-0 items-center gap-2">
				<span {...tourAnchor(TOUR_TARGET.theme)} className="inline-flex">
					<ThemeIconButton className="size-9 rounded-xl shadow-card ring-border-button-default" />
				</span>
				<a
					href="/"
					target="_blank"
					rel="noreferrer"
					className={cx(
						buttonStyles.base,
						buttonStyles.size.medium,
						buttonStyles.variant.secondary,
						"hidden rounded-xl md:inline-flex",
					)}
				>
					<RiStore2Line className="size-[18px] text-foreground-icon-secondary" aria-hidden />
					<span className={buttonStyles.label.medium}>{view.viewStoreLabel}</span>
				</a>
				<Guard permissions={[PERMISSIONS.products.create]}>
					<button
						type="button"
						onClick={view.addProduct}
						className={cx(
							buttonStyles.base,
							buttonStyles.size.medium,
							buttonStyles.variant.primary,
							"rounded-xl",
						)}
					>
						<RiAddLine className="size-5" aria-hidden />
						<span className={cx(buttonStyles.label.medium, "hidden sm:inline-flex")}>
							{view.addProductLabel}
						</span>
						<span className={cx(buttonStyles.label.medium, "sm:hidden")}>
							{view.addProductShortLabel}
						</span>
					</button>
				</Guard>
			</div>
		</header>
	)
}
