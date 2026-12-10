const ORDER_ID = /^[0-9a-z]{26}$/
const SPACES_AND_DASHES = /[\s-]/g
const QUERY_OR_HASH = /[?#]/

export function toOrderNumber(id: string): string {
	return id.toUpperCase()
}

export function parseOrderNumber(input: string): string | null {
	const [withoutQuery = ""] = input.trim().split(QUERY_OR_HASH)
	const lastPart = withoutQuery.split("/").filter(Boolean).at(-1) ?? ""
	const candidate = lastPart.replace(SPACES_AND_DASHES, "").toLowerCase()

	return ORDER_ID.test(candidate) ? candidate : null
}
