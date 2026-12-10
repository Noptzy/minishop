import type { TStoreCategory, TStoreProduct } from "@web/libs/storefront"
import {
	MIN_PRODUCTS_FOR_SHELVES,
	SHELF_SIZE,
	toCategoryBanners,
	toShelves,
} from "@web/routes/_store/produk/_hooks/to-catalog-showcase"
import { describe, expect, it } from "vitest"

const category = (id: string, slug: string): TStoreCategory => ({ id, slug, name: slug })

function product(
	id: string,
	categoryId: string,
	createdAt: string | null,
	images = 1,
): TStoreProduct {
	return {
		id,
		name: `Produk ${id}`,
		description: "",
		price: 100_000,
		stock: 5,
		soldCount: 0,
		ratingAverage: null,
		ratingCount: 0,
		imageUrls: Array.from({ length: images }, (_, index) => `https://img/${id}-${index}.webp`),
		category: category(categoryId, categoryId),
		createdAt,
		updatedAt: null,
	}
}

describe("toCategoryBanners", () => {
	const categories = [category("c1", "elektronik"), category("c2", "fashion")]

	it("makes one banner per category with a photo of its own product and a count", () => {
		const banners = toCategoryBanners(
			categories,
			[product("a", "c1", null), product("b", "c1", null), product("c", "c2", null)],
			"all",
		)

		expect(banners.map((banner) => banner.slug)).toEqual(["elektronik", "fashion"])
		expect(banners[0]?.imageUrl).toBe("/store/banners/elektronik-1.webp")
		expect(banners[0]?.countLabel).toContain("2")
	})

	it("falls back to a photo of the category's own product when it has no banner file", () => {
		const [banner] = toCategoryBanners(
			[category("c9", "tanpa-banner")],
			[product("z", "c9", null)],
			"all",
		)

		expect(banner?.imageUrl).toBe("https://img/z-0.webp")
	})

	it("leaves out the category that is already open", () => {
		const banners = toCategoryBanners(
			categories,
			[product("a", "c1", null), product("c", "c2", null)],
			"fashion",
		)

		expect(banners.map((banner) => banner.slug)).toEqual(["elektronik"])
	})

	it("leaves out a category with no products", () => {
		expect(
			toCategoryBanners(categories, [product("a", "c1", null)], "all").map((banner) => banner.slug),
		).toEqual(["elektronik"])
	})

	it("still makes a banner when there is no banner file and no photo, without an image", () => {
		const [banner] = toCategoryBanners(
			[category("c9", "tanpa-banner")],
			[product("z", "c9", null, 0)],
			"all",
		)

		expect(banner?.slug).toBe("tanpa-banner")
		expect(banner?.imageUrl).toBeUndefined()
	})

	it("returns nothing for no categories or no products", () => {
		expect(toCategoryBanners([], [], "all")).toEqual([])
		expect(toCategoryBanners(categories, [], "all")).toEqual([])
	})

	it("formats a big count with thousands dots", () => {
		const products = Array.from({ length: 1_300 }, (_, index) => product(`p${index}`, "c1", null))

		expect(toCategoryBanners(categories, products, "all")[0]?.countLabel).toContain("1.300")
	})
})

function padded(items: TStoreProduct[]): TStoreProduct[] {
	const filler = Array.from({ length: MIN_PRODUCTS_FOR_SHELVES - items.length }, (_, index) =>
		product(`filler${index}`, "c1", null),
	)
	return [...items, ...filler]
}

describe("toShelves", () => {
	it("keeps the best selling order for the first shelf", () => {
		const shelves = toShelves(
			padded([product("a", "c1", "2026-01-01"), product("b", "c1", "2026-02-01")]),
		)

		expect(shelves.best.slice(0, 2).map((card) => card.id)).toEqual(["a", "b"])
	})

	it("sorts the second shelf from the newest product to the oldest", () => {
		const shelves = toShelves(
			padded([
				product("old", "c1", "2026-01-01T00:00:00Z"),
				product("new", "c1", "2026-03-01T00:00:00Z"),
				product("mid", "c1", "2026-02-01T00:00:00Z"),
			]),
		)

		expect(shelves.newest.slice(0, 3).map((card) => card.id)).toEqual(["new", "mid", "old"])
	})

	it("puts a product without a date last on the newest shelf", () => {
		const shelves = toShelves(
			padded([product("none", "c1", null), product("dated", "c1", "2026-01-01")]),
		)

		expect(shelves.newest[0]?.id).toBe("dated")
		expect(shelves.newest.at(-1)?.id).not.toBe("dated")
	})

	it("leaves both shelves empty while the shop has too few products to fill them twice", () => {
		const few = Array.from({ length: MIN_PRODUCTS_FOR_SHELVES - 1 }, (_, index) =>
			product(`p${index}`, "c1", "2026-01-01"),
		)

		expect(toShelves(few)).toEqual({ best: [], newest: [] })
	})

	it("fills the shelves from exactly the minimum number of products", () => {
		const exact = Array.from({ length: MIN_PRODUCTS_FOR_SHELVES }, (_, index) =>
			product(`p${index}`, "c1", "2026-01-01"),
		)

		expect(toShelves(exact).best).toHaveLength(SHELF_SIZE)
	})

	it("limits both shelves and does not change the list it was given", () => {
		const products = Array.from({ length: 30 }, (_, index) =>
			product(`p${index}`, "c1", `2026-01-${String((index % 28) + 1).padStart(2, "0")}`),
		)
		const before = products.map((entry) => entry.id)

		const shelves = toShelves(products)

		expect(shelves.best).toHaveLength(SHELF_SIZE)
		expect(shelves.newest).toHaveLength(SHELF_SIZE)
		expect(products.map((entry) => entry.id)).toEqual(before)
	})

	it("returns empty shelves for an empty shop", () => {
		expect(toShelves([])).toEqual({ best: [], newest: [] })
	})
})
