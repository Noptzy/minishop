import { m } from "@web/libs/paraglide"
import {
	bannerFor,
	type TProductCard,
	type TStoreCategory,
	type TStoreProduct,
	toProductCard,
} from "@web/libs/storefront"
import { formatNumber } from "@web/utils"

export const SHELF_SIZE = 8
export const MIN_PRODUCTS_FOR_SHELVES = SHELF_SIZE * 2 + 1

export type TCategoryBanner = {
	id: string
	slug: string
	name: string
	imageUrl: string | undefined
	countLabel: string
}

export type TShelves = { best: TProductCard[]; newest: TProductCard[] }

export function toCategoryBanners(
	categories: TStoreCategory[],
	products: TStoreProduct[],
	activeSlug: string,
): TCategoryBanner[] {
	return categories
		.filter((category) => category.slug !== activeSlug)
		.map((category) => {
			const own = products.filter((product) => product.category?.id === category.id)
			return {
				id: category.id,
				slug: category.slug,
				name: category.name,
				imageUrl:
					bannerFor(category.slug) ??
					own.find((product) => product.imageUrls.length > 0)?.imageUrls[0],
				count: own.length,
			}
		})
		.filter((banner) => banner.count > 0)
		.map(({ count, ...banner }) => ({
			...banner,
			countLabel: m.store_hero_count({ count: formatNumber(count) }),
		}))
}

function byNewest(a: TStoreProduct, b: TStoreProduct): number {
	return (b.createdAt ?? "").localeCompare(a.createdAt ?? "")
}

export function toShelves(products: TStoreProduct[]): TShelves {
	if (products.length < MIN_PRODUCTS_FOR_SHELVES) return { best: [], newest: [] }

	return {
		best: products.slice(0, SHELF_SIZE).map(toProductCard),
		newest: [...products].sort(byNewest).slice(0, SHELF_SIZE).map(toProductCard),
	}
}
