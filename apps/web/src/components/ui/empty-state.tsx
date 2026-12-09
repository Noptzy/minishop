import { RiInboxLine } from "@remixicon/react"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui/typography"
import type { ReactElement, ReactNode } from "react"

type TEmptyStateProps = {
	title: string
	description?: string
	action?: ReactNode
}

export function EmptyState(props: TEmptyStateProps): ReactElement {
	return (
		<div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
			<span className="flex size-12 items-center justify-center rounded-full bg-background-secondary-default">
				<RiInboxLine className="size-6 text-foreground-icon-secondary" aria-hidden />
			</span>
			<div className="flex max-w-md flex-col gap-1">
				<Typography variant={TYPOGRAPHY_VARIANT.section}>{props.title}</Typography>
				{props.description && (
					<Typography variant={TYPOGRAPHY_VARIANT.subTitle}>{props.description}</Typography>
				)}
			</div>
			{props.action}
		</div>
	)
}
