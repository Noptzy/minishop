import { Button } from "@web/components/ui"
import type { ReactElement } from "react"

type TProductLoadMoreProps = {
	hasMore: boolean
	isLoading: boolean
	label: string
	onLoad: () => void
}

export function ProductLoadMore(props: TProductLoadMoreProps): ReactElement | null {
	if (!props.hasMore) return null

	return (
		<div className="flex justify-center pt-4">
			<Button
				variant="secondary"
				size="small"
				disabled={props.isLoading}
				aria-busy={props.isLoading}
				onClick={props.onLoad}
				className="rounded-full px-4"
			>
				{props.label}
			</Button>
		</div>
	)
}
