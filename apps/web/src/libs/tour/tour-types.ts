import type { TPermission } from "@web/libs/auth"

export type TTourSide = "top" | "right" | "bottom" | "left"

export type TTourStep = {
	target: string
	title: () => string
	description: () => string
	side?: TTourSide
}

export type TTourRoute = "/dashboard" | "/products" | "/orders"

export type TTour = {
	id: string
	route: TTourRoute
	permission: TPermission
	title: () => string
	description: () => string
	keywords: () => string
	steps: TTourStep[]
}
