import { DEFAULT_PAGE_SIZE, PAGE_SIZE_OPTIONS, type TPageSize } from "@web/libs/constant"
import type { Key } from "react-aria-components"

export function toPageSize(key: Key | null): TPageSize {
	return PAGE_SIZE_OPTIONS.find((size) => String(size) === String(key)) ?? DEFAULT_PAGE_SIZE
}

export function firstSelectedKey(keys: Iterable<Key>, fallback: string): string {
	for (const key of keys) return String(key)
	return fallback
}
