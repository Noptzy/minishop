import { SEARCH_MIN_LENGTH } from "@web/libs/constant"

export function toSearchTerm(rawValue: string): string {
	const trimmed = rawValue.trim()
	return trimmed.length < SEARCH_MIN_LENGTH ? "" : trimmed
}
