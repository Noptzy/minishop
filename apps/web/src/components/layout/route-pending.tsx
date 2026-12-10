import { Spinner } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

export function RoutePending(): ReactElement {
	return (
		<div className="flex min-h-64 items-center justify-center p-8">
			<Spinner size="lg" aria-label={m.layout_loading()} />
		</div>
	)
}
