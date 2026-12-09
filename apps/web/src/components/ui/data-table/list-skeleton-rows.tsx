import { Skeleton } from "@web/components/ui/base/skeleton/skeleton"
import type { ReactElement } from "react"

type TListSkeletonRowsProps = {
	rows?: number
}

const DEFAULT_SKELETON_ROWS = 6

export function ListSkeletonRows(props: TListSkeletonRowsProps): ReactElement {
	const rowKeys = Array.from(
		{ length: props.rows ?? DEFAULT_SKELETON_ROWS },
		(_, index) => `skeleton-row-${index}`,
	)

	return (
		<div className="flex flex-col gap-2 p-4" aria-hidden>
			{rowKeys.map((key) => (
				<Skeleton key={key} className="h-12 w-full" />
			))}
		</div>
	)
}
