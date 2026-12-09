import { splitImageUrls } from "@web/routes/_authenticated/products/_schema/product-form-schema"

const SEPARATOR = "\n"

export type TPhotoMove = -1 | 1

export function photoUrlsOf(raw: string): string[] {
	return splitImageUrls(raw)
}

export function appendPhotoUrl(raw: string, url: string): string {
	const urls = splitImageUrls(raw)
	return urls.includes(url) ? urls.join(SEPARATOR) : [...urls, url].join(SEPARATOR)
}

export function removePhotoUrl(raw: string, url: string): string {
	return splitImageUrls(raw)
		.filter((candidate) => candidate !== url)
		.join(SEPARATOR)
}

export function movePhotoUrl(raw: string, url: string, direction: TPhotoMove): string {
	const urls = splitImageUrls(raw)
	const from = urls.indexOf(url)
	const to = from + direction
	const target = urls[to]
	if (from === -1 || target === undefined) return urls.join(SEPARATOR)

	urls[to] = url
	urls[from] = target
	return urls.join(SEPARATOR)
}
