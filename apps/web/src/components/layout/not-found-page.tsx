import { RiCompass3Line } from "@remixicon/react"
import { ButtonLink, TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

export function NotFoundPage(): ReactElement {
	return (
		<div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
			<span className="flex size-14 items-center justify-center rounded-full bg-background-secondary-default">
				<RiCompass3Line className="size-7 text-foreground-icon-secondary" aria-hidden />
			</span>
			<div className="flex max-w-md flex-col gap-1">
				<Typography as="h1" variant={TYPOGRAPHY_VARIANT.title}>
					{m.not_found_title()}
				</Typography>
				<Typography variant={TYPOGRAPHY_VARIANT.subTitle}>{m.not_found_description()}</Typography>
			</div>
			<ButtonLink href="/dashboard">{m.not_found_action()}</ButtonLink>
		</div>
	)
}
