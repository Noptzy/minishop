import { RiLightbulbLine } from "@remixicon/react"
import type { TNavItem } from "@web/components/layout/nav-items"
import type { TPermission } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import type { TTour } from "@web/libs/tour"
import type { ComponentType } from "react"

export const SEARCH_ITEM_KIND = { page: "page", tour: "tour" } as const

export type TSearchItemKind = (typeof SEARCH_ITEM_KIND)[keyof typeof SEARCH_ITEM_KIND]

export type TAdminSearchItem = {
	id: string
	kind: TSearchItemKind
	label: string
	description: string
	textValue: string
	icon: ComponentType<{ className?: string }>
}

export type TAdminSearchGroup = {
	id: TSearchItemKind
	label: string
	items: TAdminSearchItem[]
}

type TSearchSources = {
	navItems: TNavItem[]
	tours: TTour[]
	hasPermission: (permission: TPermission) => boolean
}

export function toItemId(kind: TSearchItemKind, id: string): string {
	return `${kind}:${id}`
}

export function toAdminSearchGroups(sources: TSearchSources): TAdminSearchGroup[] {
	const pages = sources.navItems
		.filter((item) => sources.hasPermission(item.permission))
		.map((item) => {
			const label = item.label()
			const description = m.admin_search_page_hint()
			return {
				id: toItemId(SEARCH_ITEM_KIND.page, item.id),
				kind: SEARCH_ITEM_KIND.page,
				label,
				description,
				textValue: `${label} ${description}`,
				icon: item.icon,
			}
		})

	const tours = sources.tours
		.filter((tour) => sources.hasPermission(tour.permission))
		.map((tour) => {
			const label = tour.title()
			const description = tour.description()
			return {
				id: toItemId(SEARCH_ITEM_KIND.tour, tour.id),
				kind: SEARCH_ITEM_KIND.tour,
				label,
				description,
				textValue: `${label} ${description} ${tour.keywords()}`,
				icon: RiLightbulbLine,
			}
		})

	return [
		{ id: SEARCH_ITEM_KIND.page, label: m.admin_search_pages(), items: pages },
		{ id: SEARCH_ITEM_KIND.tour, label: m.admin_search_tours(), items: tours },
	].filter((group) => group.items.length > 0)
}
