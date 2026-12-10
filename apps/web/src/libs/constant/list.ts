export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const

export type TPageSize = (typeof PAGE_SIZE_OPTIONS)[number]

export const DEFAULT_PAGE_SIZE: TPageSize = 10

export const PAGE_SIZE_QUERY = {
	10: "10",
	20: "20",
	50: "50",
	100: "100",
} as const satisfies Record<TPageSize, string>

export const SORT_ORDER = { asc: "asc", desc: "desc" } as const

export type TSortOrder = (typeof SORT_ORDER)[keyof typeof SORT_ORDER]

export const DATE_RANGE = {
	day: "1d",
	week: "7d",
	month: "30d",
	year: "365d",
	all: "all",
} as const

export type TDateRange = (typeof DATE_RANGE)[keyof typeof DATE_RANGE]

export const SEARCH_MIN_LENGTH = 2
export const SEARCH_DEBOUNCE_MS = 300
export const QUERY_STALE_TIME_MS = 30_000
export const QUERY_RETRY_LIMIT = 2
export const QUERY_RETRY_BASE_DELAY_MS = 1000
export const QUERY_RETRY_MAX_DELAY_MS = 8000
export const PREFETCH_PAGE_AHEAD = 1
