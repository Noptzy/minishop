import { RiHistoryLine } from "@remixicon/react"
import { PageHeader } from "@web/components/layout"
import { Guard, ListCard } from "@web/components/ui"
import { PERMISSIONS } from "@web/libs/auth"
import { m } from "@web/libs/paraglide"
import { AuditFilters } from "@web/routes/_authenticated/audit/_components/audit-filters"
import { AuditPagination } from "@web/routes/_authenticated/audit/_components/audit-pagination"
import { AuditTable } from "@web/routes/_authenticated/audit/_components/audit-table"
import type { ReactElement } from "react"

export function AuditPage(): ReactElement {
	return (
		<Guard permissions={[PERMISSIONS.audit.list]}>
			<div className="flex flex-col gap-6">
				<PageHeader title={m.audit_title()} description={m.audit_description()} />
				<ListCard
					title={m.audit_list_title()}
					icon={RiHistoryLine}
					description={m.audit_list_description()}
					filters={<AuditFilters />}
					footer={<AuditPagination />}
				>
					<AuditTable />
				</ListCard>
			</div>
		</Guard>
	)
}
