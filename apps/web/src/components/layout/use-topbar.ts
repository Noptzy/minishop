import { useRouter } from "@tanstack/react-router"
import { useSidebar } from "@web/components/layout/use-sidebar"
import { m } from "@web/libs/paraglide"
import { openCreateProduct } from "@web/routes/_authenticated/products/_stores"

export function useTopbar() {
	const router = useRouter()
	const sidebar = useSidebar()

	return {
		isCollapsed: sidebar.isCollapsed,
		toggleIcon: sidebar.toggleIcon,
		toggleLabel: sidebar.toggleLabel,
		toggle: sidebar.toggle,
		openMobileNav: sidebar.openMobileNav,
		openMenuLabel: m.layout_open_menu(),
		viewStoreLabel: m.layout_view_store(),
		addProductLabel: m.layout_add_product(),
		addProductShortLabel: m.layout_add_product_short(),
		addProduct: async () => {
			await router.navigate({ to: "/products" })
			openCreateProduct()
		},
	}
}
