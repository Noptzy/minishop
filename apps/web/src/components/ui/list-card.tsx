import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui/typography"
import type { ComponentType, ReactElement, ReactNode } from "react"

type TListCardProps = {
	title: string
	description: string
	icon?: ComponentType<{ className?: string }>
	action?: ReactNode
	filters?: ReactNode
	footer?: ReactNode
	children: ReactNode
}

export function ListCard(props: TListCardProps): ReactElement {
	const Icon = props.icon

	return (
		<section className="overflow-hidden rounded-[2rem] border border-separator-border bg-background-primary-default shadow-sm">
			<div className="flex flex-col gap-4 p-5">
				<div className="flex items-start justify-between gap-3">
					<div className="flex min-w-0 items-start gap-3">
						{Icon && <Icon className="mt-0.5 size-5 shrink-0 text-foreground-icon-secondary" />}
						<div className="flex min-w-0 flex-col gap-1">
							<Typography as="h2" variant={TYPOGRAPHY_VARIANT.section} className="tracking-tight">
								{props.title}
							</Typography>
							<Typography variant={TYPOGRAPHY_VARIANT.subTitle}>{props.description}</Typography>
						</div>
					</div>
					{props.action}
				</div>
				{props.filters}
			</div>
			{props.children}
			{props.footer && <div className="px-5 pb-5">{props.footer}</div>}
		</section>
	)
}
