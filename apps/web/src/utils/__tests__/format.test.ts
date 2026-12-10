import {
	calendarDayOf,
	formatDate,
	formatDateTime,
	formatFullDate,
	formatMonth,
	formatNumber,
	formatRupiah,
	formatTime,
	formatWeekday,
	shortId,
} from "@web/utils/format"
import { describe, expect, it } from "vitest"

const NBSP = /\s/g

describe("formatRupiah", () => {
	it("formats whole rupiah without decimals", () => {
		expect(formatRupiah(85000).replace(NBSP, " ")).toBe("Rp 85.000")
	})

	it("handles zero, negatives and very large values", () => {
		expect(formatRupiah(0).replace(NBSP, " ")).toBe("Rp 0")
		expect(formatRupiah(-1500).replace(NBSP, " ")).toContain("1.500")
		expect(formatRupiah(1_000_000_000).replace(NBSP, " ")).toBe("Rp 1.000.000.000")
	})

	it("rounds fractions away", () => {
		expect(formatRupiah(100.6).replace(NBSP, " ")).toBe("Rp 101")
	})
})

describe("formatNumber", () => {
	it("uses Indonesian grouping", () => {
		expect(formatNumber(1234567)).toBe("1.234.567")
		expect(formatNumber(0)).toBe("0")
	})
})

describe("date formatting", () => {
	it("formats in Jakarta time", () => {
		expect(formatDateTime("2026-01-01T17:30:00Z")).toContain("2 Jan 2026")
		expect(formatDateTime("2026-01-01T17:30:00Z")).toContain("00.30")
	})

	it.each([null, undefined, ""])("returns an empty string for %j", (value) => {
		expect(formatDateTime(value)).toBe("")
		expect(formatDate(value)).toBe("")
	})

	it("formats a date without time", () => {
		expect(formatDate("2026-06-15T05:00:00Z")).toBe("15 Jun 2026")
	})
})

describe("shortId", () => {
	it("returns the last eight characters in upper case", () => {
		expect(shortId("01jd8x3k9abcdefgh")).toBe("ABCDEFGH")
	})

	it("returns short ids whole and empty ids empty", () => {
		expect(shortId("abc")).toBe("ABC")
		expect(shortId("")).toBe("")
	})
})

describe("formatWeekday", () => {
	it("starts the week on Monday and ends it on Sunday in Indonesian", () => {
		expect([1, 2, 3, 4, 5, 6, 7].map((day) => formatWeekday(day, "long"))).toEqual([
			"Senin",
			"Selasa",
			"Rabu",
			"Kamis",
			"Jumat",
			"Sabtu",
			"Minggu",
		])
	})

	it("has a short form", () => {
		expect(formatWeekday(1, "short")).toBe("Sen")
		expect(formatWeekday(7, "short")).toBe("Min")
	})
})

describe("dashboard dates", () => {
	it("writes the full date in Indonesian for Jakarta", () => {
		expect(formatFullDate(new Date("2026-12-09T17:30:00Z"))).toBe("Kamis, 10 Desember 2026")
		expect(formatFullDate(new Date("bukan tanggal"))).toBe("")
	})

	it("writes the 24 hour Jakarta time with a dot", () => {
		expect(formatTime("2026-12-09T23:21:00Z")).toBe("06.21")
		expect(formatTime("2026-12-10T17:00:00Z")).toBe("00.00")
		expect(formatTime(null)).toBe("")
		expect(formatTime("rusak")).toBe("")
	})

	it("names the short month of a calendar day", () => {
		expect(formatMonth("2026-11-30")).toBe("Nov")
		expect(formatMonth("2026-12-01")).toBe("Des")
	})

	it("finds the Jakarta calendar day of a moment", () => {
		expect(calendarDayOf(new Date("2026-12-09T17:00:00Z"))).toBe("2026-12-10")
		expect(calendarDayOf(new Date("2026-12-09T16:59:59Z"))).toBe("2026-12-09")
		expect(calendarDayOf(new Date("rusak"))).toBe("")
	})
})
