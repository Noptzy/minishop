import { SearchField } from "@web/components/ui/base/search-field/search-field"
import { useSearchInput } from "@web/components/ui/data-table/use-search-input"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TSearchInputProps = {
	value: string
	placeholder: string
	label: string
	onSearch: (term: string) => void
}

export function SearchInput(props: TSearchInputProps): ReactElement {
	const view = useSearchInput(props.value, props.onSearch)

	return (
		<SearchField
			key={view.inputKey}
			aria-label={props.label}
			placeholder={props.placeholder}
			defaultValue={props.value}
			onChange={view.onChange}
			onClear={view.onClear}
			clearLabel={m.list_search_clear()}
			shape="rounded"
			className="min-w-0 flex-1"
		/>
	)
}
