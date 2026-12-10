const COMBINING_MARKS = /\p{M}/gu
const WHITESPACE = /\s+/

function normalize(text: string): string {
	return text.normalize("NFD").replace(COMBINING_MARKS, "").toLowerCase()
}

export function matchesAllWords(textValue: string, inputValue: string): boolean {
	const words = normalize(inputValue).split(WHITESPACE).filter(Boolean)
	if (words.length === 0) return true

	const haystack = normalize(textValue)
	return words.every((word) => haystack.includes(word))
}
