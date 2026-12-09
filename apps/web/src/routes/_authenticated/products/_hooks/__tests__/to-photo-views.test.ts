import { m } from "@web/libs/paraglide"
import {
	toPendingPhotoView,
	toPhotoViews,
} from "@web/routes/_authenticated/products/_hooks/to-photo-views"
import { PHOTO_STATUS, type TPhotoTask } from "@web/routes/_authenticated/products/_stores"
import { describe, expect, it } from "vitest"

const URLS = ["https://shop.test/a.webp", "https://shop.test/b.webp", "https://shop.test/c.webp"]

describe("toPhotoViews", () => {
	it("returns nothing for no photos", () => {
		expect(toPhotoViews([], null)).toEqual([])
		expect(toPhotoViews([], "https://shop.test/a.webp")).toEqual([])
	})

	it("makes the first photo the cover and the active one by default", () => {
		const [first, second] = toPhotoViews(URLS, null)

		expect(first).toMatchObject({ position: 1, isCover: true, isActive: true, canMoveBack: false })
		expect(second).toMatchObject({ position: 2, isCover: false, isActive: false })
	})

	it("falls back to the first photo when the active one was removed", () => {
		const views = toPhotoViews(URLS, "https://shop.test/gone.webp")

		expect(views.map((view) => view.isActive)).toEqual([true, false, false])
	})

	it("marks exactly the chosen photo active", () => {
		const views = toPhotoViews(URLS, URLS[1] ?? null)

		expect(views.map((view) => view.isActive)).toEqual([false, true, false])
	})

	it("only blocks moving at the two ends", () => {
		const views = toPhotoViews(URLS, null)

		expect(views.map((view) => [view.canMoveBack, view.canMoveForward])).toEqual([
			[false, true],
			[true, true],
			[true, false],
		])
	})

	it("blocks both moves for a single photo", () => {
		expect(toPhotoViews([URLS[0] ?? ""], null)[0]).toMatchObject({
			canMoveBack: false,
			canMoveForward: false,
		})
	})
})

function task(patch: Partial<TPhotoTask>): TPhotoTask {
	return {
		id: "t1",
		file: new File(["x"], "kopi.jpg", { type: "image/jpeg" }),
		previewUrl: "blob:kopi",
		controller: new AbortController(),
		status: PHOTO_STATUS.compressing,
		progress: 0,
		failureMessage: null,
		...patch,
	}
}

describe("toPendingPhotoView", () => {
	it("says the photo is being shrunk while compressing", () => {
		expect(toPendingPhotoView(task({}))).toMatchObject({
			label: m.product_photo_compressing(),
			isUploading: false,
			isFailed: false,
			name: "kopi.jpg",
			previewUrl: "blob:kopi",
		})
	})

	it("shows the percentage while uploading", () => {
		expect(
			toPendingPhotoView(task({ status: PHOTO_STATUS.uploading, progress: 42 })),
		).toMatchObject({ label: m.product_photo_uploading({ percent: 42 }), isUploading: true })
	})

	it("carries the failure message when the upload failed", () => {
		expect(
			toPendingPhotoView(
				task({ status: PHOTO_STATUS.failed, failureMessage: "Foto terlalu kecil." }),
			),
		).toMatchObject({
			isFailed: true,
			label: m.product_photo_failed(),
			failureMessage: "Foto terlalu kecil.",
		})
	})

	it("never leaves the failure message undefined", () => {
		expect(toPendingPhotoView(task({ status: PHOTO_STATUS.failed })).failureMessage).toBe("")
	})
})
