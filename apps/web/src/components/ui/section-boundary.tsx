import { QueryErrorResetBoundary } from "@tanstack/react-query"
import { Skeleton } from "@web/components/ui/base/skeleton/skeleton"
import { ErrorMessage } from "@web/components/ui/error-message"
import { type ReactElement, type ReactNode, Suspense } from "react"
import { ErrorBoundary } from "react-error-boundary"

type TSectionBoundaryProps = {
	children: ReactNode
	fallback?: ReactNode
	errorClassName?: string
}

function SectionSkeleton(): ReactElement {
	return (
		<div className="flex flex-col gap-3 p-4">
			<Skeleton className="h-5 w-1/3" />
			<Skeleton className="h-4 w-full" />
			<Skeleton className="h-4 w-2/3" />
		</div>
	)
}

export function SectionBoundary(props: TSectionBoundaryProps): ReactElement {
	return (
		<QueryErrorResetBoundary>
			{({ reset }) => (
				<ErrorBoundary
					onReset={reset}
					fallbackRender={({ error, resetErrorBoundary }) => (
						<div className={props.errorClassName}>
							<ErrorMessage error={error} onRetry={resetErrorBoundary} />
						</div>
					)}
				>
					<Suspense fallback={props.fallback ?? <SectionSkeleton />}>{props.children}</Suspense>
				</ErrorBoundary>
			)}
		</QueryErrorResetBoundary>
	)
}
