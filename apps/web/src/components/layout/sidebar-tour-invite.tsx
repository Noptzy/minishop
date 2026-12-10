import { RiCloseLine, RiCompass3Fill } from "@remixicon/react"
import { useTourInvite } from "@web/components/layout/use-tour-invite"
import type { ReactElement } from "react"

export function SidebarTourInvite(): ReactElement | null {
	const view = useTourInvite()

	if (!view.isVisible) return null

	return (
		<div className="relative rounded-2xl bg-background-secondary-default p-3">
			<button
				type="button"
				onClick={view.dismiss}
				aria-label={view.dismissLabel}
				className="absolute end-2 top-2 flex size-6 items-center justify-center rounded-md text-foreground-icon-secondary outline-none transition-colors duration-150 hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
			>
				<RiCloseLine className="size-4" aria-hidden />
			</button>
			<span className="flex size-8 items-center justify-center rounded-lg bg-(image:--gradient-stat-tile-purple) text-text-white">
				<RiCompass3Fill className="size-4" aria-hidden />
			</span>
			<p className="mt-2.5 text-body-medium text-text-primary">{view.title}</p>
			<p className="mt-0.5 text-body-2-regular text-text-secondary">{view.description}</p>
			<button
				type="button"
				onClick={view.start}
				className="mt-3 h-8 w-full rounded-lg bg-button-ghost-background text-body-2-medium text-button-ghost-foreground outline-none transition-colors duration-150 hover:bg-button-ghost-hover active:bg-button-ghost-active focus-visible:ring-2 focus-visible:ring-border-focus-ring"
			>
				{view.startLabel}
			</button>
		</div>
	)
}
