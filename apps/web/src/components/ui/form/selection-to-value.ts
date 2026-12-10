import type { Key } from "react-aria-components"

export function selectionToValue(key: Key | null): string {
	return key === null ? "" : String(key)
}
