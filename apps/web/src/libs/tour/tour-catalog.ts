import { PERMISSIONS } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { TOUR_TARGET, tourSelector } from "@web/libs/tour/tour-target"
import type { TTour } from "@web/libs/tour/tour-types"

export const TOURS: TTour[] = [
	{
		id: "dashboard",
		route: "/dashboard",
		permission: PERMISSIONS.dashboard.view,
		title: () => m.tour_dashboard_title(),
		description: () => m.tour_dashboard_description(),
		keywords: () => m.tour_dashboard_keywords(),
		steps: [
			{
				target: tourSelector(TOUR_TARGET.nav),
				title: () => m.tour_dashboard_nav_title(),
				description: () => m.tour_dashboard_nav_description(),
				side: "right",
			},
			{
				target: tourSelector(TOUR_TARGET.range),
				title: () => m.tour_dashboard_range_title(),
				description: () => m.tour_dashboard_range_description(),
				side: "bottom",
			},
			{
				target: tourSelector(TOUR_TARGET.stats),
				title: () => m.tour_dashboard_stats_title(),
				description: () => m.tour_dashboard_stats_description(),
				side: "bottom",
			},
			{
				target: tourSelector(TOUR_TARGET.charts),
				title: () => m.tour_dashboard_charts_title(),
				description: () => m.tour_dashboard_charts_description(),
				side: "top",
			},
			{
				target: tourSelector(TOUR_TARGET.theme),
				title: () => m.tour_dashboard_theme_title(),
				description: () => m.tour_dashboard_theme_description(),
				side: "bottom",
			},
			{
				target: tourSelector(TOUR_TARGET.search),
				title: () => m.tour_dashboard_search_title(),
				description: () => m.tour_dashboard_search_description(),
				side: "right",
			},
		],
	},
	{
		id: "products",
		route: "/products",
		permission: PERMISSIONS.products.create,
		title: () => m.tour_products_title(),
		description: () => m.tour_products_description(),
		keywords: () => m.tour_products_keywords(),
		steps: [
			{
				target: tourSelector(TOUR_TARGET.productCreate),
				title: () => m.tour_products_create_title(),
				description: () => m.tour_products_create_description(),
				side: "bottom",
			},
			{
				target: tourSelector(TOUR_TARGET.productFilters),
				title: () => m.tour_products_filters_title(),
				description: () => m.tour_products_filters_description(),
				side: "bottom",
			},
			{
				target: tourSelector(TOUR_TARGET.productList),
				title: () => m.tour_products_list_title(),
				description: () => m.tour_products_list_description(),
				side: "top",
			},
		],
	},
	{
		id: "edit-product",
		route: "/products",
		permission: PERMISSIONS.products.update,
		title: () => m.tour_edit_title(),
		description: () => m.tour_edit_description(),
		keywords: () => m.tour_edit_keywords(),
		steps: [
			{
				target: tourSelector(TOUR_TARGET.productFilters),
				title: () => m.tour_edit_filters_title(),
				description: () => m.tour_edit_filters_description(),
				side: "bottom",
			},
			{
				target: tourSelector(TOUR_TARGET.productList),
				title: () => m.tour_edit_list_title(),
				description: () => m.tour_edit_list_description(),
				side: "top",
			},
		],
	},
	{
		id: "orders",
		route: "/orders",
		permission: PERMISSIONS.orders.list,
		title: () => m.tour_orders_title(),
		description: () => m.tour_orders_description(),
		keywords: () => m.tour_orders_keywords(),
		steps: [
			{
				target: tourSelector(TOUR_TARGET.orderFilters),
				title: () => m.tour_orders_filters_title(),
				description: () => m.tour_orders_filters_description(),
				side: "bottom",
			},
			{
				target: tourSelector(TOUR_TARGET.orderList),
				title: () => m.tour_orders_list_title(),
				description: () => m.tour_orders_list_description(),
				side: "top",
			},
		],
	},
]

export function findTour(id: string): TTour | undefined {
	return TOURS.find((tour) => tour.id === id)
}
