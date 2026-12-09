import { Button } from "@web/components/ui/base/buttons/button"
import { EmptyState } from "@web/components/ui/empty-state"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"
import { match } from "ts-pattern"

type TListEmptyStateProps = {
	isFiltered: boolean
	emptyTitle: string
	emptyDescription: string
	onClearFilters: () => void
}

export function ListEmptyState(props: TListEmptyStateProps): ReactElement {
	return match(props.isFiltered)
		.with(true, () => (
			<EmptyState
				title={m.list_filtered_empty_title()}
				description={m.list_filtered_empty_description()}
				action={
					<Button variant="secondary" size="small" onClick={props.onClearFilters}>
						{m.list_clear_filters()}
					</Button>
				}
			/>
		))
		.otherwise(() => <EmptyState title={props.emptyTitle} description={props.emptyDescription} />)
}
