import { useSelector } from "@tanstack/react-store"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useAppForm } from "@web/components/ui/form/app-form"
import { ApiProblemError } from "@web/libs/api"
import { compressImage, uploadImageWithRetry } from "@web/libs/image-upload"
import { m } from "@web/libs/paraglide"
import { ProductPhotosField } from "@web/routes/_authenticated/products/_components/product-photos-field"
import { resetProductPhotos } from "@web/routes/_authenticated/products/_stores"
import type { ReactElement } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const show = vi.fn()

vi.mock("@web/libs/toast", async (importOriginal) => ({
	...(await importOriginal<typeof import("@web/libs/toast")>()),
	useToast: () => ({ show, dismiss: vi.fn() }),
}))

vi.mock("@web/libs/image-upload", async (importOriginal) => ({
	...(await importOriginal<typeof import("@web/libs/image-upload")>()),
	compressImage: vi.fn(),
	uploadImageWithRetry: vi.fn(),
}))

const A = "https://shop.test/a.webp"
const B = "https://shop.test/b.webp"
const C = "https://shop.test/c.webp"
const compressed = { blob: new Blob(["small"]), width: 100, height: 100 }
const user = userEvent.setup({ applyAccept: false })

function Harness(props: { initial: string }): ReactElement {
	const form = useAppForm({ defaultValues: { imageUrls: props.initial } })
	const value = useSelector(form.store, (state) => state.values.imageUrls)

	return (
		<form>
			<form.AppField name="imageUrls">{() => <ProductPhotosField />}</form.AppField>
			<output aria-label="nilai">{value}</output>
		</form>
	)
}

function renderField(initial = "") {
	return render(<Harness initial={initial} />)
}

function value() {
	return screen.getByLabelText("nilai").textContent
}

function chooseFiles(...files: File[]) {
	const input = document.querySelector<HTMLInputElement>('input[type="file"]')
	if (input === null) throw new Error("no file input")
	return user.upload(input, files)
}

const photo = (name = "kopi.jpg", type = "image/jpeg") => new File(["x"], name, { type })

function deferred<T>() {
	let resolve: (value: T) => void = () => undefined
	let reject: (reason: unknown) => void = () => undefined
	const promise = new Promise<T>((res, rej) => {
		resolve = res
		reject = rej
	})
	return { promise, resolve, reject }
}

function problem(code: string) {
	return new ApiProblemError(
		{
			status: 422,
			title: "x",
			code: "VALIDATION_FAILED",
			requestId: "r",
			errors: [{ location: "body.image", code }],
		} as never,
		"fallback",
	)
}

describe("ProductPhotosField", () => {
	beforeEach(() => {
		resetProductPhotos()
		show.mockClear()
		vi.mocked(compressImage).mockReset().mockResolvedValue(compressed)
		vi.mocked(uploadImageWithRetry)
			.mockReset()
			.mockResolvedValue({ url: "https://shop.test/new.webp", width: 100, height: 100, bytes: 5 })
	})

	describe("with no photos", () => {
		it("invites the admin to drop photos and shows an empty count", () => {
			renderField()

			expect(screen.getByText(m.product_photos_drop_title())).toBeInTheDocument()
			expect(screen.getByText(m.product_photos_count({ count: 0, max: 10 }))).toBeInTheDocument()
			expect(screen.queryByRole("list")).not.toBeInTheDocument()
			expect(screen.queryByRole("img")).not.toBeInTheDocument()
		})
	})

	describe("with saved photos", () => {
		it("previews the first photo as the cover with its position", () => {
			renderField([A, B, C].join("\n"))

			expect(
				screen.getByRole("img", { name: m.product_photo_preview_alt({ position: 1, total: 3 }) }),
			).toHaveAttribute("src", A)
			expect(screen.getByText(m.product_photo_cover())).toBeInTheDocument()
			expect(screen.getByText("1 / 3")).toBeInTheDocument()
			expect(screen.getByText(m.product_photos_count({ count: 3, max: 10 }))).toBeInTheDocument()
		})

		it("steps through the carousel and stops at both ends", async () => {
			renderField([A, B, C].join("\n"))
			const previous = screen.getByRole("button", { name: m.product_photo_previous() })
			const next = screen.getByRole("button", { name: m.product_photo_next() })

			expect(previous).toBeDisabled()
			await user.click(next)
			expect(screen.getByText("2 / 3")).toBeInTheDocument()
			expect(screen.queryByText(m.product_photo_cover())).not.toBeInTheDocument()
			await user.click(next)
			expect(screen.getByText("3 / 3")).toBeInTheDocument()
			expect(next).toBeDisabled()
			await user.click(previous)
			expect(screen.getByText("2 / 3")).toBeInTheDocument()
		})

		it("jumps to a photo from its thumbnail", async () => {
			renderField([A, B, C].join("\n"))

			await user.click(
				screen.getByRole("button", { name: m.product_photo_select({ position: 3 }) }),
			)

			expect(
				screen.getByRole("img", { name: m.product_photo_preview_alt({ position: 3, total: 3 }) }),
			).toHaveAttribute("src", C)
		})

		it("tells a screen reader which thumbnail is the cover", () => {
			renderField([A, B].join("\n"))

			expect(
				screen.getByRole("button", { name: m.product_photo_select_cover({ position: 1 }) }),
			).toBeInTheDocument()
		})

		it("shows no carousel controls for a single photo", () => {
			renderField(A)

			expect(screen.queryByRole("button", { name: m.product_photo_next() })).not.toBeInTheDocument()
			expect(screen.queryByText("1 / 1")).not.toBeInTheDocument()
		})

		it("reorders photos and keeps the first one as the cover", async () => {
			renderField([A, B, C].join("\n"))

			await user.click(
				screen.getByRole("button", { name: m.product_photo_move_forward({ position: 1 }) }),
			)

			expect(value()).toBe([B, A, C].join("\n"))
			expect(
				screen.getByRole("img", { name: m.product_photo_preview_alt({ position: 2, total: 3 }) }),
			).toHaveAttribute("src", A)
		})

		it("blocks moving the first photo back and the last photo forward", () => {
			renderField([A, B].join("\n"))

			expect(
				screen.getByRole("button", { name: m.product_photo_move_back({ position: 1 }) }),
			).toBeDisabled()
			expect(
				screen.getByRole("button", { name: m.product_photo_move_forward({ position: 2 }) }),
			).toBeDisabled()
		})

		it("removes a photo and falls back to the first one in the preview", async () => {
			renderField([A, B, C].join("\n"))
			await user.click(
				screen.getByRole("button", { name: m.product_photo_select({ position: 2 }) }),
			)

			await user.click(
				screen.getByRole("button", { name: m.product_photo_remove({ position: 2 }) }),
			)

			expect(value()).toBe([A, C].join("\n"))
			expect(
				screen.getByRole("img", { name: m.product_photo_preview_alt({ position: 1, total: 2 }) }),
			).toHaveAttribute("src", A)
		})

		it("clears the preview when the last photo is removed", async () => {
			renderField(A)

			await user.click(
				screen.getByRole("button", { name: m.product_photo_remove({ position: 1 }) }),
			)

			expect(value()).toBe("")
			expect(screen.queryByRole("img")).not.toBeInTheDocument()
		})
	})

	describe("uploading", () => {
		it("shows the photo shrinking, then uploading with a percentage, then adds it and previews it", async () => {
			const compressing = deferred<typeof compressed>()
			const uploading = deferred<{ url: string; width: number; height: number; bytes: number }>()
			vi.mocked(compressImage).mockReturnValue(compressing.promise)
			vi.mocked(uploadImageWithRetry).mockImplementation((_blob, options) => {
				options.onProgress(0.5)
				return uploading.promise
			})
			renderField()

			await chooseFiles(photo())
			expect(await screen.findByText(m.product_photo_compressing())).toBeInTheDocument()
			expect(
				screen.getByRole("img", { name: m.product_photo_pending_alt({ name: "kopi.jpg" }) }),
			).toBeInTheDocument()

			compressing.resolve(compressed)
			expect(
				await screen.findByText(m.product_photo_uploading({ percent: 50 })),
			).toBeInTheDocument()
			expect(value()).toBe("")

			uploading.resolve({ url: "https://shop.test/new.webp", width: 1, height: 1, bytes: 1 })
			await waitFor(() => expect(value()).toBe("https://shop.test/new.webp"))
			expect(screen.queryByText(m.product_photo_uploading({ percent: 50 }))).not.toBeInTheDocument()
			expect(
				screen.getByRole("img", { name: m.product_photo_preview_alt({ position: 1, total: 1 }) }),
			).toHaveAttribute("src", "https://shop.test/new.webp")
		})

		it("appends uploaded photos after the saved ones and previews the newest", async () => {
			renderField(A)

			await chooseFiles(photo())

			await waitFor(() => expect(value()).toBe(`${A}\nhttps://shop.test/new.webp`))
			expect(
				screen.getByRole("img", { name: m.product_photo_preview_alt({ position: 2, total: 2 }) }),
			).toHaveAttribute("src", "https://shop.test/new.webp")
		})

		it("keeps every photo when several finish at the same moment", async () => {
			let counter = 0
			vi.mocked(uploadImageWithRetry).mockImplementation(async () => {
				counter += 1
				return { url: `https://shop.test/p${counter}.webp`, width: 1, height: 1, bytes: 1 }
			})
			renderField()

			await chooseFiles(photo("1.jpg"), photo("2.jpg"), photo("3.jpg"))

			await waitFor(() => expect(value().split("\n")).toHaveLength(3))
			expect(new Set(value().split("\n")).size).toBe(3)
		})

		it("refuses a file that is not a supported picture and says why", async () => {
			renderField()

			await chooseFiles(photo("anim.gif", "image/gif"))

			expect(compressImage).not.toHaveBeenCalled()
			expect(show).toHaveBeenCalledWith(
				expect.objectContaining({
					title: m.product_photos_rejected({ count: 1 }),
					description: m.photo_error_unsupported({ name: "anim.gif" }),
				}),
			)
			expect(screen.queryByRole("list")).not.toBeInTheDocument()
		})

		it("accepts the good files in a mixed selection and reports the bad one", async () => {
			renderField()

			await chooseFiles(photo("a.jpg"), photo("b.gif", "image/gif"))

			await waitFor(() => expect(value()).toBe("https://shop.test/new.webp"))
			expect(show).toHaveBeenCalledTimes(1)
		})

		it("does not add a photo that is already in the list and tells the admin", async () => {
			vi.mocked(uploadImageWithRetry).mockResolvedValue({ url: A, width: 1, height: 1, bytes: 1 })
			renderField(A)

			await chooseFiles(photo())

			await waitFor(() =>
				expect(show).toHaveBeenCalledWith(
					expect.objectContaining({ title: m.product_photos_duplicate() }),
				),
			)
			expect(value()).toBe(A)
		})

		it("keeps only what fits under the ten photo limit and reports the rest", async () => {
			const nine = Array.from({ length: 9 }, (_, index) => `https://shop.test/${index}.webp`)
			renderField(nine.join("\n"))

			await chooseFiles(photo("1.jpg"), photo("2.jpg"), photo("3.jpg"))

			await waitFor(() => expect(value().split("\n")).toHaveLength(10))
			expect(compressImage).toHaveBeenCalledTimes(1)
			expect(show).toHaveBeenCalledWith(
				expect.objectContaining({ title: m.product_photos_limit({ max: 10, count: 2 }) }),
			)
		})

		it("disables the picker and explains why when ten photos are already there", () => {
			const ten = Array.from({ length: 10 }, (_, index) => `https://shop.test/${index}.webp`)
			renderField(ten.join("\n"))

			expect(screen.getByText(m.product_photos_full({ max: 10 }))).toBeInTheDocument()
			expect(screen.getByRole("button", { name: m.product_photos_drop_action() })).toBeDisabled()
		})
	})

	describe("when an upload goes wrong", () => {
		it("keeps the photo as a failed tile with a plain explanation, then retries it", async () => {
			vi.mocked(uploadImageWithRetry).mockRejectedValueOnce(problem("MIMETYPES"))
			renderField()

			await chooseFiles(photo())
			const alert = await screen.findByRole("alert")
			expect(alert).toHaveTextContent(m.photo_error_server_type())
			expect(value()).toBe("")

			await user.click(
				screen.getByRole("button", { name: m.product_photo_retry({ name: "kopi.jpg" }) }),
			)

			await waitFor(() => expect(value()).toBe("https://shop.test/new.webp"))
			expect(screen.queryByRole("alert")).not.toBeInTheDocument()
		})

		it("lets the admin discard a failed photo", async () => {
			vi.mocked(compressImage).mockRejectedValue(new Error("decode"))
			renderField()

			await chooseFiles(photo())
			await screen.findByRole("alert")
			await user.click(
				screen.getByRole("button", { name: m.product_photo_discard({ name: "kopi.jpg" }) }),
			)

			expect(screen.queryByRole("alert")).not.toBeInTheDocument()
			expect(screen.queryByRole("list")).not.toBeInTheDocument()
		})

		it("never shows server text, only the friendly message", async () => {
			vi.mocked(uploadImageWithRetry).mockRejectedValue(new Error("SQLSTATE[08006] secret host"))
			renderField()

			await chooseFiles(photo())

			expect(await screen.findByRole("alert")).toHaveTextContent(m.error_generic())
			expect(document.body.textContent).not.toMatch(/SQLSTATE|secret host/)
		})

		it("lets the admin cancel an upload that is still running", async () => {
			const uploading = deferred<{ url: string; width: number; height: number; bytes: number }>()
			vi.mocked(uploadImageWithRetry).mockReturnValue(uploading.promise)
			renderField()

			await chooseFiles(photo())
			await screen.findByRole("button", { name: m.product_photo_cancel({ name: "kopi.jpg" }) })
			await user.click(
				screen.getByRole("button", { name: m.product_photo_cancel({ name: "kopi.jpg" }) }),
			)
			uploading.reject(new DOMException("aborted", "AbortError"))

			await waitFor(() => expect(screen.queryByRole("list")).not.toBeInTheDocument())
			expect(value()).toBe("")
			expect(show).not.toHaveBeenCalled()
		})

		it("shows the failed tile inside the photo list", async () => {
			vi.mocked(compressImage).mockRejectedValue(new Error("decode"))
			renderField(A)

			await chooseFiles(photo())

			const list = await screen.findByRole("list", { name: m.product_photo_list() })
			expect(within(list).getAllByRole("listitem")).toHaveLength(2)
		})
	})
})
