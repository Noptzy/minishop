import { useRouter } from "@tanstack/react-router"
import { ErrorMessage } from "@web/components/ui"
import type { ReactElement } from "react"

type TRouteErrorPageProps = {
	error: unknown
	reset: () => void
}

export function RouteErrorPage(props: TRouteErrorPageProps): ReactElement {
	const router = useRouter()

	return (
		<div className="flex min-h-dvh items-center justify-center p-6">
			<ErrorMessage
				error={props.error}
				onRetry={() => {
					props.reset()
					router.invalidate()
				}}
			/>
		</div>
	)
}
