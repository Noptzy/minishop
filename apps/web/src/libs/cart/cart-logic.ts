export type TCartItem = { productId: string; quantity: number }

export const CART_LIMITS = { maxLines: 50, maxQuantity: 99 } as const

const MIN_QUANTITY = 1

function clampQuantity(quantity: number, stock: number): number {
	if (!Number.isFinite(quantity)) return MIN_QUANTITY
	const ceiling = Math.min(CART_LIMITS.maxQuantity, Math.max(MIN_QUANTITY, Math.floor(stock)))
	return Math.min(ceiling, Math.max(MIN_QUANTITY, Math.floor(quantity)))
}

export function addItem(
	items: TCartItem[],
	productId: string,
	quantity: number,
	stock: number,
): TCartItem[] {
	if (stock < MIN_QUANTITY) return items
	const existing = items.find((item) => item.productId === productId)

	if (existing) {
		return items.map((item) =>
			item.productId === productId
				? { productId, quantity: clampQuantity(item.quantity + quantity, stock) }
				: item,
		)
	}

	if (items.length >= CART_LIMITS.maxLines) return items
	return [...items, { productId, quantity: clampQuantity(quantity, stock) }]
}

export function setQuantity(
	items: TCartItem[],
	productId: string,
	quantity: number,
	stock: number,
): TCartItem[] {
	if (stock < MIN_QUANTITY) return items
	return items.map((item) =>
		item.productId === productId ? { productId, quantity: clampQuantity(quantity, stock) } : item,
	)
}

export function removeItem(items: TCartItem[], productId: string): TCartItem[] {
	return items.filter((item) => item.productId !== productId)
}

export function countUnits(items: TCartItem[]): number {
	return items.reduce((sum, item) => sum + item.quantity, 0)
}

function isCartItem(value: unknown): value is TCartItem {
	return (
		typeof value === "object" &&
		value !== null &&
		"productId" in value &&
		typeof value.productId === "string" &&
		"quantity" in value &&
		typeof value.quantity === "number"
	)
}

export function parseStoredCart(raw: string | null): TCartItem[] {
	if (raw === null) return []

	try {
		const parsed: unknown = JSON.parse(raw)
		if (!Array.isArray(parsed)) return []

		const seen = new Set<string>()
		const items: TCartItem[] = []

		for (const candidate of parsed) {
			if (!isCartItem(candidate) || seen.has(candidate.productId)) continue
			if (candidate.productId === "" || !Number.isFinite(candidate.quantity)) continue
			seen.add(candidate.productId)
			items.push({
				productId: candidate.productId,
				quantity: Math.min(
					CART_LIMITS.maxQuantity,
					Math.max(MIN_QUANTITY, Math.floor(candidate.quantity)),
				),
			})
		}

		return items.slice(0, CART_LIMITS.maxLines)
	} catch {
		return []
	}
}
