import {
	RiAddCircleLine,
	RiArrowGoBackLine,
	RiDeleteBinLine,
	RiEditLine,
	RiHistoryLine,
	RiStackLine,
} from "@remixicon/react"
import { m } from "@web/libs/paraglide"
import { AUDIT_ACTION } from "@web/routes/_authenticated/audit/_constants"
import { auditDetail } from "@web/routes/_authenticated/audit/_hooks/audit-detail"
import type { TAuditLog } from "@web/routes/_authenticated/audit/_schema"
import { formatDateTime, shortId } from "@web/utils"
import type { ComponentType } from "react"

export type TAuditRow = {
	id: string
	icon: ComponentType<{ className?: string }>
	actionLabel: string
	entityLabel: string
	detail: string
	actorLabel: string
	createdLabel: string
}

const ACTION_ICONS: Record<string, ComponentType<{ className?: string }>> = {
	[AUDIT_ACTION.created]: RiAddCircleLine,
	[AUDIT_ACTION.updated]: RiEditLine,
	[AUDIT_ACTION.deleted]: RiDeleteBinLine,
	[AUDIT_ACTION.restored]: RiArrowGoBackLine,
	[AUDIT_ACTION.stockAdjusted]: RiStackLine,
}

function actionLabel(action: string): string {
	const labels: Record<string, () => string> = {
		[AUDIT_ACTION.created]: () => m.audit_action_created(),
		[AUDIT_ACTION.updated]: () => m.audit_action_updated(),
		[AUDIT_ACTION.deleted]: () => m.audit_action_deleted(),
		[AUDIT_ACTION.restored]: () => m.audit_action_restored(),
		[AUDIT_ACTION.stockAdjusted]: () => m.audit_action_stock_adjusted(),
	}
	return labels[action]?.() ?? m.audit_action_unknown()
}

export function toAuditRow(log: TAuditLog): TAuditRow {
	return {
		id: log.id,
		icon: ACTION_ICONS[log.action] ?? RiHistoryLine,
		actionLabel: actionLabel(log.action),
		entityLabel: m.audit_entity_product({ code: shortId(log.entityId) }),
		detail: auditDetail(log),
		actorLabel: m.audit_actor_admin({ code: shortId(log.actorId) }),
		createdLabel: formatDateTime(log.createdAt),
	}
}
