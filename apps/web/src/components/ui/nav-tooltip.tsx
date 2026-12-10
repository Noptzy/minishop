import { Tooltip, TooltipTrigger } from "@web/components/ui/base/tooltip/tooltip"
import type { ComponentProps, ReactElement } from "react"
import { Focusable } from "react-aria-components"

type TNavTooltipProps = {
	label: string
	isEnabled: boolean
	children: ComponentProps<typeof Focusable>["children"]
}

export function NavTooltip(props: TNavTooltipProps): ReactElement {
	if (!props.isEnabled) return <>{props.children}</>

	return (
		<TooltipTrigger delay={0}>
			<Focusable>{props.children}</Focusable>
			<Tooltip placement="right">{props.label}</Tooltip>
		</TooltipTrigger>
	)
}
