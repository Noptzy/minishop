import { isApiProblemError } from "@web/libs/api"

export const ITEM_ISSUE = {
	insufficientStock: "INSUFFICIENT_STOCK",
	unavailable: "PRODUCT_UNAVAILABLE",
} as const

export type TItemIssues = Record<string, string>

const ITEM_LOCATION = /^body\.items\.(\d+)\./

export function toItemIssues(error: unknown, productIds: string[]): TItemIssues {
	if (!isApiProblemError(error)) return {}
	const issues: TItemIssues = {}

	for (const item of error.problem.errors ?? []) {
		const index = ITEM_LOCATION.exec(item.location)?.[1]
		const productId = index === undefined ? undefined : productIds[Number(index)]

		if (productId !== undefined && issues[productId] === undefined) issues[productId] = item.code
	}

	return issues
}
