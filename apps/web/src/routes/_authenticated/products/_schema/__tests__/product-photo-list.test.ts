import {
	appendPhotoUrl,
	movePhotoUrl,
	photoUrlsOf,
	removePhotoUrl,
} from "@web/routes/_authenticated/products/_schema/product-photo-list"
import { describe, expect, it } from "vitest"

const A = "https://shop.test/a.webp"
const B = "https://shop.test/b.webp"
const C = "https://shop.test/c.webp"
const ABC = [A, B, C].join("\n")

describe("photoUrlsOf", () => {
	it("returns nothing for an empty or blank value", () => {
		expect(photoUrlsOf("")).toEqual([])
		expect(photoUrlsOf("  \n \r\n  ")).toEqual([])
	})

	it("trims lines and accepts windows line breaks", () => {
		expect(photoUrlsOf(` ${A} \r\n${B}\r\n`)).toEqual([A, B])
	})
})

describe("appendPhotoUrl", () => {
	it("starts the list with the first photo", () => {
		expect(appendPhotoUrl("", A)).toBe(A)
	})

	it("adds to the end and keeps the order", () => {
		expect(appendPhotoUrl(`${A}\n${B}`, C)).toBe(ABC)
	})

	it("does not add the same photo twice", () => {
		expect(appendPhotoUrl(`${A}\n${B}`, A)).toBe(`${A}\n${B}`)
	})
})

describe("removePhotoUrl", () => {
	it("removes only the chosen photo", () => {
		expect(removePhotoUrl(ABC, B)).toBe(`${A}\n${C}`)
	})

	it("empties the list when the last photo goes", () => {
		expect(removePhotoUrl(A, A)).toBe("")
	})

	it("leaves the list alone when the photo is not there", () => {
		expect(removePhotoUrl(`${A}\n${B}`, C)).toBe(`${A}\n${B}`)
	})
})

describe("movePhotoUrl", () => {
	it("moves a photo forward by swapping with its neighbour", () => {
		expect(movePhotoUrl(ABC, A, 1)).toBe([B, A, C].join("\n"))
	})

	it("moves a photo back by swapping with its neighbour", () => {
		expect(movePhotoUrl(ABC, C, -1)).toBe([A, C, B].join("\n"))
	})

	it("cannot move the first photo back", () => {
		expect(movePhotoUrl(ABC, A, -1)).toBe(ABC)
	})

	it("cannot move the last photo forward", () => {
		expect(movePhotoUrl(ABC, C, 1)).toBe(ABC)
	})

	it("ignores a photo that is not in the list", () => {
		expect(movePhotoUrl(ABC, "https://shop.test/z.webp", 1)).toBe(ABC)
	})

	it("works on a single photo", () => {
		expect(movePhotoUrl(A, A, 1)).toBe(A)
	})
})
