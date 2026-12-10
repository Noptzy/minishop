import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import type { ReactElement, ReactNode } from "react"

type TPageHeaderProps = {
	title: string
	description: string
	action?: ReactNode
}

export function PageHeader(props: TPageHeaderProps): ReactElement {
	return (
		<header className="flex flex-wrap items-start justify-between gap-4">
			<div className="flex min-w-0 flex-col gap-1">
				<Typography as="h1" variant={TYPOGRAPHY_VARIANT.title} className="tracking-tighter">
					{props.title}
				</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.subTitle}>{props.description}</Typography>
			</div>
			{props.action}
		</header>
	)
}
