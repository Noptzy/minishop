import { getRouteApi } from "@tanstack/react-router"

export const productDetailRoute = getRouteApi("/_authenticated/products/$productId")
