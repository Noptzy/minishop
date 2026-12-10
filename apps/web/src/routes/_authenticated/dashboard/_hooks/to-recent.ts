import {
	RiAddCircleLine,
	RiArrowGoBackLine,
	RiDeleteBinLine,
	RiEditLine,
	RiHistoryLine,
	RiStackLine,
} from "@remixicon/react"
import { m } from "@web/libs/paraglide"
import {
	auditChangedFields,
	auditDetail,
	auditStockDelta,
} from "@web/routes/_authenticated/audit/_hooks/audit-detail"
import { relativeDayTime } from "@web/routes/_authenticated/dashboard/_hooks/to-relative-time"
import type {
	TDashboardAuditLog,
	TDashboardOrder,
} from "@web/routes/_authenticated/dashboard/_schema"
import { formatNumber, formatRupiah, shortId, toInitials } from "@web/utils"
import type { ComponentType } from "react"

type TIcon = ComponentType<{ className?: string }>

export const CHANGE_TONE = {
	info: "info",
	success: "success",
	accent: "accent",
	neutral: "neutral",
	danger: "danger",
} as const

export type TChangeTone = (typeof CHANGE_TONE)[keyof typeof CHANGE_TONE]

export type TRecentOrder = {
	id: string
	title: string
	meta: string
	mobileMeta: string
	buyer: string
	initials: string
	tone: number
	total: string
	time: string
	imageUrl: string | null
}

export type TRecentChange = {
	id: string
	icon: TIcon
	tone: TChangeTone
	title: string
	detail: string
	time: string
}

export const CHANGE_ACTIONS: Record<
	string,
	{ icon: TIcon; tone: TChangeTone; label: () => string }
> = {
	created: { icon: RiAddCircleLine, tone: "success", label: () => m.audit_action_created() },
	updated: { icon: RiEditLine, tone: "accent", label: () => m.audit_action_updated() },
	deleted: { icon: RiDeleteBinLine, tone: "danger", label: () => m.audit_action_deleted() },
	restored: { icon: RiArrowGoBackLine, tone: "info", label: () => m.audit_action_restored() },
	stock_adjusted: { icon: RiStackLine, tone: "info", label: () => m.audit_action_stock_adjusted() },
}

const TONE_COUNT = 8

export function toneOfName(name: string): number {
	let hash = 0
	for (const char of name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 997
	return hash % TONE_COUNT
}

export function toRecentOrders(orders: TDashboardOrder[], now: Date): TRecentOrder[] {
	return orders.map((order) => {
		const code = shortId(order.id)
		const total = formatRupiah(order.total)
		return {
			id: order.id,
			title: order.firstItemName ?? m.dashboard_order_fallback({ code }),
			meta: m.dashboard_order_meta({ code, count: formatNumber(order.itemCount ?? 0) }),
			mobileMeta: m.dashboard_order_mobile_meta({ total, buyer: order.customerName }),
			buyer: order.customerName,
			initials: toInitials(order.customerName),
			tone: toneOfName(order.customerName),
			total,
			time: relativeDayTime(order.createdAt, now, "long"),
			imageUrl: order.firstItemImageUrl ?? null,
		}
	})
}

function changeDetail(log: TDashboardAuditLog): string {
	if (log.action === "stock_adjusted") {
		const delta = auditStockDelta(log)
		return m.dashboard_change_stock({ delta: `${delta > 0 ? "+" : ""}${formatNumber(delta)}` })
	}
	if (log.action === "updated") return auditChangedFields(log).join(", ")
	return auditDetail(log)
}

function snapshotName(value: unknown): string | null {
	if (typeof value !== "object" || value === null || Array.isArray(value)) return null
	const name = Object.entries(value).find(([key]) => key === "name")?.[1]
	return typeof name === "string" && name !== "" ? name : null
}

export function toRecentChanges(logs: TDashboardAuditLog[], now: Date): TRecentChange[] {
	return logs.map((log) => {
		const action = CHANGE_ACTIONS[log.action]
		const name = snapshotName(log.after) ?? snapshotName(log.before)
		const detail = changeDetail(log)
		const subject = name ?? m.dashboard_change_product({ code: shortId(log.entityId) })

		return {
			id: log.id,
			icon: action?.icon ?? RiHistoryLine,
			tone: action?.tone ?? CHANGE_TONE.neutral,
			title: action?.label() ?? m.audit_action_unknown(),
			detail:
				detail === "" || detail === name
					? subject
					: m.dashboard_change_detail({ name: subject, detail }),
			time: relativeDayTime(log.createdAt, now, "short"),
		}
	})
}
