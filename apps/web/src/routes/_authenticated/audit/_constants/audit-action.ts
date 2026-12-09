export const AUDIT_ACTION = {
	created: "created",
	updated: "updated",
	deleted: "deleted",
	restored: "restored",
	stockAdjusted: "stock_adjusted",
} as const

export type TAuditAction = (typeof AUDIT_ACTION)[keyof typeof AUDIT_ACTION]
