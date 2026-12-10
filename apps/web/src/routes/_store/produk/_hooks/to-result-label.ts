import { m } from "@web/libs/paraglide"

export function toResultLabel(count: number, totalPages: number): string {
	if (count <= 0) return m.store_result_none()
	if (totalPages > 1) return m.store_result_count({ count })
	return m.store_result_total({ count })
}
