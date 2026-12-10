export const PERMISSIONS = {
	dashboard: { view: "dashboard.view" },
	products: {
		list: "products.list",
		create: "products.create",
		update: "products.update",
		delete: "products.delete",
		restore: "products.restore",
		adjustStock: "products.adjust-stock",
	},
	orders: { list: "orders.list", view: "orders.view" },
	audit: { list: "audit.list" },
} as const

type TPermissionGroup = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]
type TValuesOf<TGroup> = TGroup extends unknown ? TGroup[keyof TGroup] : never

export type TPermission = TValuesOf<TPermissionGroup>

export const ADMIN_PERMISSIONS: readonly TPermission[] = Object.values(PERMISSIONS).flatMap(
	(group) => Object.values(group),
)
