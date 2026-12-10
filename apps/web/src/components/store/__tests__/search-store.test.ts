import {
	MIN_TERM_LENGTH,
	resetSearch,
	searchStore,
	setSearchDraft,
	setSearchTerm,
} from "@web/components/store/search-store"
import { beforeEach, describe, expect, it } from "vitest"

beforeEach(resetSearch)

describe("search store", () => {
	it("starts empty", () => {
		expect(searchStore.state).toEqual({ draft: "", term: "" })
	})

	it("keeps what is being typed apart from the term that is searched", () => {
		setSearchDraft("headph")
		expect(searchStore.state).toEqual({ draft: "headph", term: "" })

		setSearchTerm("headphone")
		expect(searchStore.state.draft).toBe("headph")
		expect(searchStore.state.term).toBe("headphone")
	})

	it("trims the term, so blank typing searches for nothing", () => {
		setSearchTerm("   ")
		expect(searchStore.state.term).toBe("")

		setSearchTerm("  kaos  ")
		expect(searchStore.state.term).toBe("kaos")
	})

	it("resets both", () => {
		setSearchDraft("a")
		setSearchTerm("a")

		resetSearch()

		expect(searchStore.state).toEqual({ draft: "", term: "" })
	})

	it("asks for at least two characters", () => {
		expect(MIN_TERM_LENGTH).toBe(2)
	})
})
