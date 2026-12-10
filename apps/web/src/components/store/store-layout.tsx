import { Outlet } from "@tanstack/react-router"
import { StoreFooter } from "@web/components/store/store-footer"
import { StoreHeader } from "@web/components/store/store-header"
import { StoreMobileSearch } from "@web/components/store/store-mobile-search"
import { MotionConfig } from "motion/react"
import type { ReactElement } from "react"

export function StoreLayout(): ReactElement {
	return (
		<MotionConfig reducedMotion="user">
			<div className="flex min-h-dvh flex-col bg-background-full">
				<StoreHeader />
				<StoreMobileSearch />
				<main className="flex-1">
					<Outlet />
				</main>
				<StoreFooter />
			</div>
		</MotionConfig>
	)
}
