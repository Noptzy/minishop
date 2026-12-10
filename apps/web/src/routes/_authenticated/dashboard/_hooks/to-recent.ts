import {
	RiAddCircleLine,
	RiArrowGoBackLine,
	RiDeleteBinLine,
	RiEditLine,
	RiHistoryLine,
	RiStackLine,
} from "@remixicon/react"
import { m } from "@web/libs/paraglide"
import type {
	TDashboardAuditLog,
	TDashboardOrder,
} from "@web/routes/_authenticated/dashboard/_schema"
import { formatDateTime, formatNumber, formatRupiah, shortId } from "@web/utils"
import type { ComponentType } from "react"

type TIcon = ComponentType<{ className?: string }>

export type TRecentOrder = {
	id: string
	title: string
	subtitle: string
	total: string
}

export type TRecentChange = {
	id: string
	icon: TIcon
	title: string
	subtitle: string
}

const ACTIONS: Record<string, { icon: TIcon; label: () => string }> = {
	created: { icon: RiAddCircleLine, label: () => m.audit_action_created() },
	updated: { icon: RiEditLine, label: () => m.audit_action_updated() },
	deleted: { icon: RiDeleteBinLine, label: () => m.audit_action_deleted() },
	restored: { icon: RiArrowGoBackLine, label: () => m.audit_action_restored() },
	stock_adjusted: { icon: RiStackLine, label: () => m.audit_action_stock_adjusted() },
}

export function toRecentOrders(orders: TDashboardOrder[]): TRecentOrder[] {
	return orders.map((order) => ({
		id: order.id,
		title: order.customerName,
		subtitle: m.dashboard_order_subtitle({
			code: shortId(order.id),
			count: formatNumber(order.itemCount ?? 0),
		}),
		total: formatRupiah(order.total),
	}))
}

export function toRecentChanges(logs: TDashboardAuditLog[]): TRecentChange[] {
	return logs.map((log) => {
		const action = ACTIONS[log.action]

		return {
			id: log.id,
			icon: action?.icon ?? RiHistoryLine,
			title: action?.label() ?? m.audit_action_unknown(),
			subtitle: m.dashboard_change_subtitle({
				code: shortId(log.entityId),
				time: formatDateTime(log.createdAt),
			}),
		}
	})
}
