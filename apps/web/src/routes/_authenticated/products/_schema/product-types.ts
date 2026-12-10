import type { components } from "@web/libs/api"

export type TProduct = components["schemas"]["Product"]
export type TCategory = components["schemas"]["Category"]
export type TCreateProductPayload = components["schemas"]["CreateProductRequest"]
export type TUpdateProductPayload = components["schemas"]["UpdateProductRequest"]
export type TAdjustStockPayload = components["schemas"]["AdjustProductStockRequest"]
export type TProductInsights = components["schemas"]["ProductInsights"]
export type TProductReview = components["schemas"]["Review"]
