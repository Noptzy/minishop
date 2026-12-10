import type {
	TProduct,
	TProductInsights,
	TProductReview,
} from "@web/routes/_authenticated/products/_schema"

export function productFixture(overrides: Partial<TProduct> = {}): TProduct {
	return {
		id: "01JDPRODUCT00000000ABCDEFGH",
		name: "Kaos Katun Premium Polos",
		description: "Kaos katun combed 30s.\nAdem dipakai seharian.",
		price: 85_000,
		stock: 24,
		soldCount: 1_240,
		ratingAverage: 4.6,
		ratingCount: 12,
		ratingBreakdown: [
			{ stars: 5, count: 8 },
			{ stars: 4, count: 3 },
			{ stars: 3, count: 0 },
			{ stars: 2, count: 1 },
			{ stars: 1, count: 0 },
		],
		imageUrls: ["https://cdn.example.com/kaos-1.webp", "https://cdn.example.com/kaos-2.webp"],
		category: { id: "01JDCATEGORY000000000000AA", name: "Fashion", slug: "fashion" },
		version: 3,
		deletedAt: null,
		createdAt: "2026-11-01T03:00:00Z",
		updatedAt: "2026-12-09T03:00:00Z",
		...overrides,
	}
}

function day(date: string, revenue: number, unitsSold: number, orders: number) {
	return { date, revenue, unitsSold, orders }
}

export function insightsFixture(overrides: Partial<TProductInsights> = {}): TProductInsights {
	return {
		productId: "01JDPRODUCT00000000ABCDEFGH",
		range: "7d",
		from: "2026-12-04T00:00:00+07:00",
		to: "2026-12-10T23:59:59+07:00",
		totals: { orders: 4, unitsSold: 6, revenue: 510_000 },
		previousTotals: { orders: 2, unitsSold: 2, revenue: 170_000 },
		daily: [
			day("2026-12-04", 0, 0, 0),
			day("2026-12-05", 85_000, 1, 1),
			day("2026-12-06", 0, 0, 0),
			day("2026-12-07", 170_000, 2, 1),
			day("2026-12-08", 0, 0, 0),
			day("2026-12-09", 255_000, 3, 2),
			day("2026-12-10", 0, 0, 0),
		],
		previousDaily: [
			day("2026-11-27", 85_000, 1, 1),
			day("2026-11-28", 0, 0, 0),
			day("2026-11-29", 0, 0, 0),
			day("2026-11-30", 85_000, 1, 1),
			day("2026-12-01", 0, 0, 0),
			day("2026-12-02", 0, 0, 0),
			day("2026-12-03", 0, 0, 0),
		],
		...overrides,
	}
}

export function reviewFixture(overrides: Partial<TProductReview> = {}): TProductReview {
	return {
		id: "01JDREVIEW000000000000ABCD",
		productId: "01JDPRODUCT00000000ABCDEFGH",
		authorName: "Siti Rahmawati",
		rating: 5,
		comment: "Bahannya adem, jahitannya rapi.",
		createdAt: "2026-12-08T03:00:00Z",
		...overrides,
	}
}
