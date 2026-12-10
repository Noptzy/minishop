import type { APIRequestContext } from "@playwright/test"

export type TApiProduct = {
	id: string
	name: string
	stock: number
	price: number
	soldCount: number
	ratingCount: number
	ratingAverage: number | null
	imageUrls: string[]
	category?: { slug: string; name: string }
}

export async function listProducts(request: APIRequestContext): Promise<TApiProduct[]> {
	const response = await request.get("/api/v1/products?pageSize=50")
	const body: { data: TApiProduct[] } = await response.json()
	return body.data
}

export async function readProduct(
	request: APIRequestContext,
	productId: string,
): Promise<TApiProduct> {
	const response = await request.get(`/api/v1/products/${productId}`)
	const body: { data: TApiProduct } = await response.json()
	return body.data
}
