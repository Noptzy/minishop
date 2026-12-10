import { RiInbox2Line } from "@remixicon/react"
import type { ComponentType, ReactElement, ReactNode } from "react"

type TCardEmptyProps = {
	description: string
	icon?: ComponentType<{ className?: string }>
	action?: ReactNode
}

export function CardEmpty(props: TCardEmptyProps): ReactElement {
	const Icon = props.icon ?? RiInbox2Line

	return (
		<div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl bg-background-primary-default p-6 text-center shadow-card">
			<span className="flex size-11 items-center justify-center rounded-full bg-background-secondary-default text-foreground-icon-secondary">
				<Icon className="size-5" aria-hidden />
			</span>
			<p className="max-w-72 text-body-regular text-text-secondary">{props.description}</p>
			{props.action}
		</div>
	)
}
