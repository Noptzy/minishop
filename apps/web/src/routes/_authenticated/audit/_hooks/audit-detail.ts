import { m } from "@web/libs/paraglide"
import { AUDIT_ACTION } from "@web/routes/_authenticated/audit/_constants"
import type { TAuditLog } from "@web/routes/_authenticated/audit/_schema"

type TSnapshot = Record<string, unknown>

const FIELD_LABELS: Record<string, () => string> = {
	name: () => m.product_field_name(),
	description: () => m.product_field_description(),
	price: () => m.product_field_price(),
	categoryId: () => m.product_field_category(),
	category_id: () => m.product_field_category(),
	imageUrls: () => m.product_field_images(),
	image_urls: () => m.product_field_images(),
	stock: () => m.product_field_stock(),
}

function asSnapshot(value: unknown): TSnapshot {
	return typeof value === "object" && value !== null && !Array.isArray(value)
		? Object.fromEntries(Object.entries(value))
		: {}
}

function changedFieldLabels(before: TSnapshot, after: TSnapshot): string[] {
	return Object.keys(after)
		.filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]))
		.map((key) => FIELD_LABELS[key]?.())
		.filter((label): label is string => label !== undefined)
}

function stockDetail(after: TSnapshot): string {
	const delta = Number(after.delta ?? 0)
	const sign = delta > 0 ? "+" : ""
	return m.audit_detail_stock({ delta: `${sign}${delta}`, stock: Number(after.stock ?? 0) })
}

export function auditChangedFields(log: TAuditLog): string[] {
	return changedFieldLabels(asSnapshot(log.before), asSnapshot(log.after))
}

export function auditStockDelta(log: TAuditLog): number {
	const delta = Number(asSnapshot(log.after).delta ?? 0)
	return Number.isFinite(delta) ? delta : 0
}

export function auditDetail(log: TAuditLog): string {
	const before = asSnapshot(log.before)
	const after = asSnapshot(log.after)

	if (log.action === AUDIT_ACTION.stockAdjusted) return stockDetail(after)
	if (log.action === AUDIT_ACTION.updated) {
		return m.audit_detail_changed({ fields: changedFieldLabels(before, after).join(", ") })
	}
	return typeof after.name === "string" ? after.name : String(before.name ?? "")
}
