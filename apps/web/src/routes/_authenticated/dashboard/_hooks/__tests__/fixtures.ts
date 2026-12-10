import type { TDashboard } from "@web/routes/_authenticated/dashboard/_schema"

export function dashboardFixture(overrides: Partial<TDashboard> = {}): TDashboard {
	return {
		range: "7d",
		from: "2026-12-04T00:00:00+07:00",
		to: "2026-12-10T23:59:59+07:00",
		totals: { orders: 12, revenue: 3_600_000, itemsSold: 30, averageOrderValue: 300_000 },
		previousTotals: { orders: 10, revenue: 3_000_000, itemsSold: 30, averageOrderValue: 300_000 },
		daily: [
			{ date: "2026-12-04", orders: 1, revenue: 300_000 },
			{ date: "2026-12-05", orders: 0, revenue: 0 },
			{ date: "2026-12-06", orders: 4, revenue: 1_200_000 },
		],
		previousDaily: [
			{ date: "2026-11-27", orders: 2, revenue: 600_000 },
			{ date: "2026-11-28", orders: 1, revenue: 0 },
			{ date: "2026-11-29", orders: 3, revenue: 900_000 },
		],
		topProducts: [
			{
				productId: "p1",
				name: "Kaos Katun Premium Polos",
				categoryId: "c1",
				quantity: 14,
				revenue: 1_246_000,
				imageUrl: "https://cdn.example.com/kaos-1.webp",
			},
			{
				productId: "p2",
				name: "Power Bank 20.000 mAh",
				categoryId: "c2",
				quantity: 3,
				revenue: 825_000,
				imageUrl: null,
			},
		],
		categories: [
			{ categoryId: "c1", name: "Fashion", quantity: 14, revenue: 2_000_000 },
			{ categoryId: "c2", name: "Elektronik", quantity: 3, revenue: 1_000_000 },
			{ categoryId: "c3", name: "Olahraga", quantity: 1, revenue: 1 },
		],
		inventory: { activeProducts: 10, outOfStock: 1, lowStock: 2, healthy: 7, lowStockThreshold: 5 },
		heatmap: Array.from({ length: 42 }, (_, index) => ({
			weekday: Math.floor(index / 6) + 1,
			slot: index % 6,
			orders: 0,
		})),
		ratings: {
			total: 0,
			average: null,
			distribution: [5, 4, 3, 2, 1].map((stars) => ({ stars, count: 0 })),
		},
		funnel: [
			{ stage: "active", count: 10 },
			{ stage: "available", count: 8 },
			{ stage: "sold", count: 4 },
			{ stage: "reviewed", count: 2 },
		],
		...overrides,
	}
}
