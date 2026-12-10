import type { TStoreCategory, TStoreProduct } from "@web/libs/storefront"
import {
	HERO_MEDIA,
	isBannerSlide,
	type THeroMedia,
	toHeroSlides,
} from "@web/routes/_store/_hooks/to-home"
import { describe, expect, it } from "vitest"

const NO_MEDIA: Record<string, THeroMedia> = {}

const category = (id: string, slug: string, name: string): TStoreCategory => ({ id, slug, name })

function product(id: string, categoryId: string, stock: number, images = 1): TStoreProduct {
	return {
		id,
		name: `Produk ${id}`,
		description: "",
		price: 100_000,
		stock,
		soldCount: 0,
		ratingAverage: null,
		ratingCount: 0,
		imageUrls: Array.from({ length: images }, (_, index) => `https://img/${id}-${index}.webp`),
		category: category(categoryId, categoryId, categoryId),
		createdAt: null,
		updatedAt: null,
	}
}

const electronics = category("c1", "elektronik", "Elektronik")
const fashion = category("c2", "fashion", "Fashion")

describe("toHeroSlides", () => {
	it("makes one slide per category with its own products", () => {
		const slides = toHeroSlides(
			[electronics, fashion],
			[product("a", "c1", 5), product("b", "c2", 5), product("c", "c1", 5)],
			NO_MEDIA,
		)

		expect(slides.map((slide) => slide.slug)).toEqual(["elektronik", "fashion"])
		expect(slides[0]?.cards.map((card) => card.id)).toEqual(["a", "c"])
		expect(slides[1]?.cards.map((card) => card.id)).toEqual(["b"])
	})

	it("puts products that are in stock before the sold out ones", () => {
		const slides = toHeroSlides(
			[electronics],
			[product("a", "c1", 0), product("b", "c1", 3), product("c", "c1", 0)],
			NO_MEDIA,
		)

		expect(slides[0]?.cards.map((card) => card.id)).toEqual(["b", "a", "c"])
	})

	it("shows at most four tiles and four category slides", () => {
		const categories = Array.from({ length: 6 }, (_, index) =>
			category(`c${index}`, `slug-${index}`, `Kategori ${index}`),
		)
		const products = categories.flatMap((entry) =>
			Array.from({ length: 7 }, (_, index) => product(`${entry.id}-${index}`, entry.id, 1)),
		)

		const slides = toHeroSlides(categories, products, NO_MEDIA)

		expect(slides).toHaveLength(4)
		expect(slides.every((slide) => slide.cards.length === 4)).toBe(true)
	})

	it("skips a category that has no product with a photo", () => {
		const slides = toHeroSlides(
			[electronics, fashion],
			[product("a", "c1", 5, 0), product("b", "c2", 5)],
			NO_MEDIA,
		)

		expect(slides.map((slide) => slide.slug)).toEqual(["fashion"])
	})

	it("returns no slides for a shop without categories or products", () => {
		expect(toHeroSlides([], [], NO_MEDIA)).toEqual([])
		expect(toHeroSlides([electronics], [], NO_MEDIA)).toEqual([])
	})

	it("ignores products that belong to no category", () => {
		const orphan = { ...product("o", "c1", 5), category: undefined }

		expect(toHeroSlides([electronics], [orphan], NO_MEDIA)).toEqual([])
	})

	it("counts every product of the category in the label, not only the tiles", () => {
		const products = Array.from({ length: 1_200 }, (_, index) => product(`p${index}`, "c1", 1))

		const [slide] = toHeroSlides([electronics], products, NO_MEDIA)

		expect(slide?.countLabel).toContain("1.200")
		expect(slide?.cards).toHaveLength(4)
	})

	it("falls back to the first product photo and uses prepared media when it exists", () => {
		const media: Record<string, THeroMedia> = {
			elektronik: { imageUrl: "/store/hero/elektronik.webp" },
		}

		const slides = toHeroSlides(
			[electronics, fashion],
			[product("a", "c1", 5), product("b", "c2", 5)],
			media,
		)

		expect(slides[0]?.media?.imageUrl).toBe("/store/hero/elektronik.webp")
		expect(slides[1]?.media).toBeUndefined()
		expect(slides[1]?.fallbackImageUrl).toBe("https://img/b-0.webp")
	})
})

describe("toHeroSlides promo slide", () => {
	const promoMedia: Record<string, THeroMedia> = {
		promo: { videoUrl: "/store/hero/promo.mp4", posterUrl: "/store/hero/promo.webp" },
	}

	it("comes first, shows the best products of the whole shop and links to every category", () => {
		const slides = toHeroSlides(
			[electronics, fashion],
			[product("a", "c1", 5), product("b", "c2", 5)],
			promoMedia,
		)

		expect(slides.map((slide) => slide.id)).toEqual(["promo", "c1", "c2"])
		expect(slides[0]?.slug).toBe("all")
		expect(slides[0]?.cards.map((card) => card.id)).toEqual(["a", "b"])
		expect(slides[0]?.media?.videoUrl).toBe("/store/hero/promo.mp4")
	})

	it("is left out when no promo video is configured", () => {
		const slides = toHeroSlides([electronics], [product("a", "c1", 5)], NO_MEDIA)

		expect(slides.map((slide) => slide.id)).toEqual(["c1"])
	})

	it("is left out when no product has a photo to show", () => {
		const slides = toHeroSlides([electronics], [product("a", "c1", 5, 0)], promoMedia)

		expect(slides).toEqual([])
	})

	it("counts all products in its label", () => {
		const products = Array.from({ length: 1_500 }, (_, index) => product(`p${index}`, "c1", 1))

		const [promo] = toHeroSlides([electronics], products, promoMedia)

		expect(promo?.countLabel).toContain("1.500")
	})
})

describe("HERO_MEDIA", () => {
	it("points at a video with a poster, or at a banner, inside the store folder", () => {
		for (const media of Object.values(HERO_MEDIA)) {
			if (media.videoUrl !== undefined) {
				expect(media.videoUrl).toMatch(/^\/store\/hero\/[a-z-]+\.mp4$/)
				expect(media.posterUrl).toMatch(/^\/store\/hero\/[a-z-]+\.webp$/)
			} else {
				expect(media.imageUrl).toMatch(/^\/store\/banners\/[a-z-]+-\d\.webp$/)
			}
		}
	})

	it("gives every category slide either a video or a banner so none shows a stretched product photo", () => {
		for (const slug of ["promo", "elektronik", "fashion", "olahraga", "rumah-tangga"]) {
			const media = HERO_MEDIA[slug]
			expect(media?.videoUrl ?? media?.imageUrl, slug).toBeDefined()
		}
	})
})

describe("isBannerSlide", () => {
	const base = {
		id: "x",
		slug: "x",
		name: "X",
		countLabel: "1",
		cards: [],
		fallbackImageUrl: undefined,
	}

	it("is true for a still banner without video", () => {
		expect(isBannerSlide({ ...base, media: { imageUrl: "/store/banners/a-1.webp" } })).toBe(true)
	})

	it("is false for a video slide, even when it also has a poster image", () => {
		expect(isBannerSlide({ ...base, media: { videoUrl: "/a.mp4", posterUrl: "/a.webp" } })).toBe(
			false,
		)
		expect(isBannerSlide({ ...base, media: { videoUrl: "/a.mp4", imageUrl: "/a.webp" } })).toBe(
			false,
		)
	})

	it("is false when there is no prepared media at all", () => {
		expect(isBannerSlide({ ...base, media: undefined })).toBe(false)
		expect(isBannerSlide({ ...base, media: {} })).toBe(false)
	})
})
