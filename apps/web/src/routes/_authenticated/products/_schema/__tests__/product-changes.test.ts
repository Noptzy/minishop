import { m } from "@web/libs/paraglide"
import { diffProductValues } from "@web/routes/_authenticated/products/_schema/product-changes"
import {
	EMPTY_PRODUCT,
	type TProductFormValues,
} from "@web/routes/_authenticated/products/_schema/product-form-schema"
import { describe, expect, it } from "vitest"

const A = "https://shop.test/a.webp"
const B = "https://shop.test/b.webp"
const C = "https://shop.test/c.webp"

const base: TProductFormValues = {
	...EMPTY_PRODUCT,
	name: "Kopi",
	description: "Enak",
	price: "1000",
	categoryId: "cat-1",
	imageUrls: `${A}\n${B}`,
}

function changesOf(imageUrls: string) {
	return diffProductValues(base, { ...base, imageUrls }, [])
}

describe("diffProductValues photos", () => {
	it("reports nothing when the photos are the same", () => {
		expect(changesOf(`${A}\n${B}`)).toEqual([])
	})

	it("ignores spacing differences that do not change the photos", () => {
		expect(changesOf(` ${A} \r\n${B}\n\n`)).toEqual([])
	})

	it("counts photos before and after when one is added", () => {
		const [change] = changesOf(`${A}\n${B}\n${C}`)

		expect(change).toMatchObject({
			id: "imageUrls",
			label: m.product_field_images(),
			before: m.product_image_count({ count: 2 }),
			after: m.product_image_count({ count: 3 }),
		})
	})

	it("counts photos when one is removed", () => {
		expect(changesOf(A)[0]).toMatchObject({
			before: m.product_image_count({ count: 2 }),
			after: m.product_image_count({ count: 1 }),
		})
	})

	it("says the order changed when the same photos are swapped", () => {
		expect(changesOf(`${B}\n${A}`)[0]).toMatchObject({
			before: m.product_image_count({ count: 2 }),
			after: m.product_photos_reordered({ count: 2 }),
		})
	})

	it("says the content changed when one photo is replaced by another", () => {
		expect(changesOf(`${A}\n${C}`)[0]?.after).toBe(m.product_photos_reordered({ count: 2 }))
	})

	it("reports the last photo going away as zero photos", () => {
		expect(changesOf("")[0]).toMatchObject({ after: m.product_image_count({ count: 0 }) })
	})

	it("lists other field changes before the photo change", () => {
		const changes = diffProductValues(base, { ...base, name: "Kopi Gayo", imageUrls: A }, [])

		expect(changes.map((change) => change.id)).toEqual(["name", "imageUrls"])
	})
})
