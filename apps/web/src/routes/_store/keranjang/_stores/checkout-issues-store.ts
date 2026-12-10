import { createStore } from "@tanstack/react-store"
import type { TItemIssues } from "@web/routes/_store/keranjang/_schema"

export const checkoutIssuesStore = createStore<{ issues: TItemIssues }>({ issues: {} })

export function setCheckoutIssues(issues: TItemIssues): void {
	checkoutIssuesStore.setState(() => ({ issues }))
}

export function clearCheckoutIssues(): void {
	checkoutIssuesStore.setState(() => ({ issues: {} }))
}
