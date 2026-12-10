import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import type { TDataColumn } from "@web/components/ui/data-table"
import { m } from "@web/libs/paraglide"
import type { TAuditRow } from "@web/routes/_authenticated/audit/_hooks"

export function auditColumns(): TDataColumn<TAuditRow>[] {
	return [
		{
			id: "createdAt",
			header: m.audit_column_time(),
			sortKey: "createdAt",
			cell: (row) => (
				<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{row.createdLabel}</Typography>
			),
		},
		{
			id: "action",
			header: m.audit_column_action(),
			cell: (row) => (
				<div className="flex min-w-0 items-center gap-3">
					<row.icon className="size-5 shrink-0 text-foreground-icon-secondary" />
					<div className="flex min-w-0 flex-col">
						<Typography variant={TYPOGRAPHY_VARIANT.label}>{row.actionLabel}</Typography>
						<Typography variant={TYPOGRAPHY_VARIANT.caption}>{row.entityLabel}</Typography>
					</div>
				</div>
			),
		},
		{
			id: "detail",
			header: m.audit_column_detail(),
			cell: (row) => (
				<Typography variant={TYPOGRAPHY_VARIANT.paragraph} className="break-words">
					{row.detail}
				</Typography>
			),
		},
		{
			id: "actor",
			header: m.audit_column_actor(),
			cell: (row) => (
				<Typography variant={TYPOGRAPHY_VARIANT.paragraph}>{row.actorLabel}</Typography>
			),
		},
	]
}
