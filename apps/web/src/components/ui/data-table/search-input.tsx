import { SearchField } from "@web/components/ui/base/search-field/search-field"
import { toSearchTerm } from "@web/components/ui/data-table/search-term"
import { useDebouncedCallback } from "@web/components/ui/data-table/use-debounced-callback"
import { SEARCH_DEBOUNCE_MS } from "@web/libs/constant"
import { m } from "@web/libs/paraglide"
import type { ReactElement } from "react"

type TSearchInputProps = {
	value: string
	placeholder: string
	label: string
	onSearch: (term: string) => void
}

export function SearchInput(props: TSearchInputProps): ReactElement {
	const search = useDebouncedCallback(
		(rawValue: string) => props.onSearch(toSearchTerm(rawValue)),
		SEARCH_DEBOUNCE_MS,
	)

	return (
		<SearchField
			aria-label={props.label}
			placeholder={props.placeholder}
			defaultValue={props.value}
			onChange={search}
			onClear={() => props.onSearch("")}
			clearLabel={m.list_search_clear()}
			shape="rounded"
			className="min-w-0 flex-1"
		/>
	)
}
