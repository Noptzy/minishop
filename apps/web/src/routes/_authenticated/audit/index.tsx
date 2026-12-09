import { createFileRoute } from "@tanstack/react-router"
import { PERMISSIONS, requirePermission } from "@web/libs/auth"
import { loadQueryData } from "@web/libs/tanstack-query"
import { auditListQueryOptions } from "@web/routes/_authenticated/audit/_apis"
import { AuditPage } from "@web/routes/_authenticated/audit/_components"
import { auditListSearchSchema } from "@web/routes/_authenticated/audit/_schema"

export const Route = createFileRoute("/_authenticated/audit/")({
	validateSearch: auditListSearchSchema,
	beforeLoad: ({ context }) => requirePermission(context.session, PERMISSIONS.audit.list),
	loaderDeps: ({ search }) => search,
	loader: ({ context, deps }) => loadQueryData(context.queryClient, auditListQueryOptions(deps)),
	component: AuditPage,
})
