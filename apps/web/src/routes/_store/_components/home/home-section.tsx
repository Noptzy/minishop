import { Reveal } from "@web/components/store"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import type { ReactElement, ReactNode } from "react"

type THomeSectionProps = {
	title: string
	description?: string
	action?: ReactNode
	children: ReactNode
	id?: string
}

export function HomeSection(props: THomeSectionProps): ReactElement {
	return (
		<section id={props.id} className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6">
			<Reveal className="flex flex-wrap items-end justify-between gap-4">
				<div className="flex max-w-2xl flex-col gap-2">
					<Typography as="h2" variant={TYPOGRAPHY_VARIANT.title} className="tracking-tight">
						{props.title}
					</Typography>
					{props.description && (
						<Typography variant={TYPOGRAPHY_VARIANT.subTitle}>{props.description}</Typography>
					)}
				</div>
				{props.action}
			</Reveal>
			{props.children}
		</section>
	)
}
