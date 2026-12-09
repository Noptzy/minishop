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
		<section className="rounded-[28px] bg-background-secondary-default p-1.5">
			<div className="overflow-hidden rounded-[22px] bg-background-primary-default">
				<div className="flex flex-col gap-4 border-b border-separator-border p-4">
					<div className="flex items-start justify-between gap-3">
						<div className="flex min-w-0 items-start gap-3">
							{Icon && <Icon className="mt-0.5 size-5 shrink-0 text-foreground-icon-secondary" />}
							<div className="flex min-w-0 flex-col gap-1">
								<Typography as="h2" variant={TYPOGRAPHY_VARIANT.section}>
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
			</div>
			{props.footer && <div className="px-1 pt-1">{props.footer}</div>}
		</section>
	)
}
