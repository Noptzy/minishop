import { Button } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TFilterFooterProps = {
	onReset: () => void
	onDone?: () => void
	doneLabel?: string
}

export function FilterFooter(props: TFilterFooterProps): ReactElement {
	return (
		<div className="flex items-center justify-between gap-3 border-t border-separator-border pt-3">
			<Button type="button" variant="ghost" size="small" onClick={props.onReset}>
				{m.store_filter_reset()}
			</Button>
			<Button
				type={props.onDone ? "button" : "submit"}
				variant="primary"
				size="small"
				onClick={props.onDone}
				className="rounded-full"
			>
				{props.doneLabel ?? m.store_filter_done()}
			</Button>
		</div>
	)
}
