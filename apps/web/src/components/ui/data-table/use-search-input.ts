import { toSearchTerm } from "@web/components/ui/data-table/search-term"
import { useDebouncedCallback } from "@web/components/ui/data-table/use-debounced-callback"
import { SEARCH_DEBOUNCE_MS } from "@web/libs/constant"
import { useRef } from "react"

export function useSearchInput(value: string, onSearch: (term: string) => void) {
	const emitted = useRef(value)
	const version = useRef(0)

	if (value !== emitted.current) {
		emitted.current = value
		version.current += 1
	}

	const emit = (rawValue: string) => {
		const term = toSearchTerm(rawValue)
		emitted.current = term
		onSearch(term)
	}

	const onChange = useDebouncedCallback(emit, SEARCH_DEBOUNCE_MS)

	return { inputKey: version.current, onChange, onClear: () => emit("") }
}
