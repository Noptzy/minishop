import { cx } from "@web/utils/cx"
import type { ComponentType, ReactElement, ReactNode } from "react"

type TChartCardProps = {
	icon: ComponentType<{ className?: string }>
	label: string
	headline?: ReactNode
	caption?: string
	aside?: ReactNode
	children: ReactNode
	className?: string
	bodyClassName?: string
}

export function ChartCard(props: TChartCardProps): ReactElement {
	const Icon = props.icon

	return (
		<section
			className={cx(
				"flex h-full min-w-0 flex-col rounded-3xl bg-background-secondary-default p-5",
				props.className,
			)}
		>
			<header className="flex flex-wrap items-start justify-between gap-3">
				<div className="min-w-0">
					<h2 className="flex items-center gap-2 text-body-medium text-text-secondary">
						<Icon className="size-4 shrink-0 text-foreground-icon-secondary" />
						{props.label}
					</h2>
					{props.headline}
					{props.caption && (
						<p className="mt-0.5 text-body-2-regular text-text-secondary">{props.caption}</p>
					)}
				</div>
				{props.aside}
			</header>
			<div className={cx("mt-4 flex min-h-0 flex-1 flex-col", props.bodyClassName)}>
				{props.children}
			</div>
		</section>
	)
}
