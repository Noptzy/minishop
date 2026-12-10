export type TFactRow = { label: string; value: string }

export type TDescriptionBlock =
	| { kind: "heading"; id: string; text: string }
	| { kind: "paragraph"; id: string; text: string }
	| { kind: "bullets"; id: string; items: string[] }
	| { kind: "facts"; id: string; rows: TFactRow[] }

export const LONG_DESCRIPTION_CHARS = 280

const BLOCK_BREAK = /\n[ \t]*\n/
const HEADING_LINE = /^#\s+(\S.*)$/
const BULLET_LINE = /^[-*]\s+(\S.*)$/
const FACT_LINE = /^([^:\n]{2,40}):\s+(\S.*)$/

function classify(block: string, index: number): TDescriptionBlock {
	const lines = block
		.split("\n")
		.map((line) => line.trim())
		.filter((line) => line.length > 0)

	const heading = lines.length === 1 ? HEADING_LINE.exec(lines[0] ?? "") : null
	if (heading !== null) return { kind: "heading", id: `heading-${index}`, text: heading[1] ?? "" }

	const bullets = lines.map((line) => BULLET_LINE.exec(line))
	if (bullets.every((match) => match !== null)) {
		return {
			kind: "bullets",
			id: `bullets-${index}`,
			items: bullets.map((match) => match?.[1] ?? ""),
		}
	}

	const facts = lines.map((line) => FACT_LINE.exec(line))
	if (facts.every((match) => match !== null)) {
		return {
			kind: "facts",
			id: `facts-${index}`,
			rows: facts.map((match) => ({ label: match?.[1] ?? "", value: match?.[2] ?? "" })),
		}
	}

	return { kind: "paragraph", id: `paragraph-${index}`, text: block }
}

export function toDescriptionBlocks(description: string): TDescriptionBlock[] {
	return description
		.replace(/\r\n?/g, "\n")
		.split(BLOCK_BREAK)
		.map((block) => block.trim())
		.filter((block) => block.length > 0)
		.map(classify)
}

export function descriptionLength(blocks: TDescriptionBlock[]): number {
	return blocks.reduce((total, block) => {
		if (block.kind === "bullets") return total + block.items.join("").length
		if (block.kind === "facts")
			return total + block.rows.reduce((sum, row) => sum + row.label.length + row.value.length, 0)
		return total + block.text.length
	}, 0)
}

export function isLongDescription(blocks: TDescriptionBlock[]): boolean {
	return descriptionLength(blocks) > LONG_DESCRIPTION_CHARS
}
