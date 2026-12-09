import { RiErrorWarningLine, RiRefreshLine } from "@remixicon/react"
import { Button } from "@web/components/ui/base/buttons/button"
import { TYPOGRAPHY_VARIANT, Typography } from "@web/components/ui/typography"
import { extractErrorMessage, extractRequestId } from "@web/libs/errors"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TErrorMessageProps = {
	error: unknown
	onRetry?: () => void
}

export function ErrorMessage(props: TErrorMessageProps): ReactElement {
	const requestId = extractRequestId(props.error)

	return (
		<div role="alert" className="flex flex-col items-center gap-3 px-6 py-12 text-center">
			<span className="flex size-12 items-center justify-center rounded-full bg-background-tertiary-error">
				<RiErrorWarningLine className="size-6 text-foreground-icon-error" aria-hidden />
			</span>
			<Typography variant={TYPOGRAPHY_VARIANT.section}>
				{extractErrorMessage(props.error)}
			</Typography>
			{requestId && (
				<Typography variant={TYPOGRAPHY_VARIANT.caption}>
					{m.error_request_id({ requestId })}
				</Typography>
			)}
			{props.onRetry && (
				<Button
					variant="secondary"
					size="small"
					leadingIcon={RiRefreshLine}
					onClick={props.onRetry}
				>
					{m.common_retry()}
				</Button>
			)}
		</div>
	)
}
