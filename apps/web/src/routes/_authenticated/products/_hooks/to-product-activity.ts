import { RiHistoryLine } from "@remixicon/react"
import { m } from "@web/libs/paraglide"
import { AUDIT_ACTION } from "@web/routes/_authenticated/audit/_constants"
import {
	auditChangedFields,
	auditDetail,
} from "@web/routes/_authenticated/audit/_hooks/audit-detail"
import type { TAuditLog } from "@web/routes/_authenticated/audit/_schema"
import {
	CHANGE_ACTIONS,
	CHANGE_TONE,
	type TChangeTone,
	toneOfName,
} from "@web/routes/_authenticated/dashboard/_hooks/to-recent"
import { relativeDayTime } from "@web/routes/_authenticated/dashboard/_hooks/to-relative-time"
import type { TOrder } from "@web/routes/_authenticated/orders/_schema"
import { formatDateTime, formatNumber, formatRupiah, shortId, toInitials } from "@web/utils"
import type { ComponentType } from "react"

export type TProductOrderRow = {
	id: string
	code: string
	buyer: string
	initials: string
	tone: number
	totalLabel: string
	itemsLabel: string
	timeLabel: string
	dateLabel: string
}

export type TProductHistoryRow = {
	id: string
	icon: ComponentType<{ className?: string }>
	tone: TChangeTone
	title: string
	detail: string
	timeLabel: string
}

export function toProductOrderRow(order: TOrder, now: Date): TProductOrderRow {
	return {
		id: order.id,
		code: m.product_order_code({ code: shortId(order.id) }),
		buyer: order.customerName,
		initials: toInitials(order.customerName),
		tone: toneOfName(order.customerName),
		totalLabel: formatRupiah(order.total),
		itemsLabel: m.orders_item_count({ count: formatNumber(order.itemCount ?? 0) }),
		timeLabel: relativeDayTime(order.createdAt, now, "long"),
		dateLabel: formatDateTime(order.createdAt),
	}
}

function historyDetail(log: TAuditLog): string {
	if (log.action === AUDIT_ACTION.stockAdjusted) return auditDetail(log)
	if (log.action !== AUDIT_ACTION.updated) return ""
	const fields = auditChangedFields(log)
	return fields.length > 0 ? m.product_history_changed({ fields: fields.join(", ") }) : ""
}

export function toProductHistoryRow(log: TAuditLog, now: Date): TProductHistoryRow {
	const action = CHANGE_ACTIONS[log.action]

	return {
		id: log.id,
		icon: action?.icon ?? RiHistoryLine,
		tone: action?.tone ?? CHANGE_TONE.neutral,
		title: action?.label() ?? m.audit_action_unknown(),
		detail: historyDetail(log),
		timeLabel: relativeDayTime(log.createdAt, now, "long"),
	}
}
