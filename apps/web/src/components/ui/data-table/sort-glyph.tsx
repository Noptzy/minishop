import { ChevronSortDown, ChevronUpDownSmall } from "@web/components/ui/foundations/icons/chevrons"
import type { ReactElement } from "react"
import { match } from "ts-pattern"

type TSortGlyphProps = {
	direction: "ascending" | "descending" | undefined
}

export function SortGlyph(props: TSortGlyphProps): ReactElement {
	return match(props.direction)
		.with("ascending", () => <ChevronSortDown className="size-4 rotate-180" aria-hidden />)
		.with("descending", () => <ChevronSortDown className="size-4" aria-hidden />)
		.otherwise(() => <ChevronUpDownSmall className="size-4 opacity-60" aria-hidden />)
}
