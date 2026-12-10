import { useBreadcrumbs } from "@web/components/layout/use-breadcrumbs"
import { Breadcrumb, BreadcrumbItem } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

export function Breadcrumbs(): ReactElement {
	const view = useBreadcrumbs()

	return (
		<Breadcrumb aria-label={m.layout_breadcrumb()}>
			<BreadcrumbItem onClick={view.goHome}>{m.app_name()}</BreadcrumbItem>
			{view.crumbs.map((crumb) => (
				<BreadcrumbItem
					key={crumb.id}
					current={crumb.isCurrent}
					onClick={crumb.to === undefined ? undefined : () => view.goTo(crumb.to ?? "")}
				>
					{crumb.label}
				</BreadcrumbItem>
			))}
		</Breadcrumb>
	)
}
