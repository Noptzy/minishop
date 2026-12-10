import { RiSearchEyeLine } from "@remixicon/react"
import { Link } from "@tanstack/react-router"
import { RouteErrorPage } from "@web/components/layout/route-error-page"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import { isMissingOrder } from "@web/routes/_store/pesanan/_hooks/is-missing-order"
import type { ReactElement } from "react"

type TOrderErrorPageProps = {
	error: unknown
	reset: () => void
}

export function OrderErrorPage(props: TOrderErrorPageProps): ReactElement {
	if (!isMissingOrder(props.error)) {
		return <RouteErrorPage error={props.error} reset={props.reset} />
	}

	return (
		<div className="mx-auto flex max-w-xl flex-col items-center gap-4 px-4 py-16 text-center sm:px-6">
			<span className="flex size-14 items-center justify-center rounded-full bg-background-secondary-default">
				<RiSearchEyeLine className="size-7 text-foreground-icon-secondary" aria-hidden />
			</span>
			<Typography as="h1" variant={TYPOGRAPHY_VARIANT.title}>
				{m.store_order_missing_title()}
			</Typography>
			<Typography variant={TYPOGRAPHY_VARIANT.subTitle}>{m.store_order_missing_text()}</Typography>
			<Link
				to="/pesanan"
				className="inline-flex h-11 items-center rounded-xl bg-accent-600 px-5 text-body-medium text-text-white hover:bg-accent-700"
			>
				{m.store_order_missing_action()}
			</Link>
		</div>
	)
}
