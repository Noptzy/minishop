import { ApiProblemError } from "@web/libs/api"
import { isAbortError } from "@web/libs/image-upload/abort-error"
import { IMAGE_UPLOAD_LIMIT } from "@web/libs/image-upload/image-upload-limits"
import { uploadImage } from "@web/libs/image-upload/upload-image"
import { uploadImageWithRetry } from "@web/libs/image-upload/upload-image-with-retry"
import { wait } from "@web/libs/image-upload/wait"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@web/libs/image-upload/upload-image")
vi.mock("@web/libs/image-upload/wait")

const uploaded = { url: "https://shop.test/a.webp", width: 10, height: 10, bytes: 5 }
const options = { signal: new AbortController().signal, onProgress: vi.fn() }
const blob = new Blob(["photo"])

function problem(status: number, code: string) {
	return new ApiProblemError({ status, title: "x", code, requestId: "r" } as never, "fallback")
}

describe("uploadImageWithRetry", () => {
	beforeEach(() => {
		vi.mocked(uploadImage).mockReset()
		vi.mocked(wait).mockReset().mockResolvedValue(undefined)
	})

	it("uploads once when the first attempt works", async () => {
		vi.mocked(uploadImage).mockResolvedValueOnce(uploaded)

		await expect(uploadImageWithRetry(blob, options)).resolves.toBe(uploaded)
		expect(uploadImage).toHaveBeenCalledTimes(1)
		expect(wait).not.toHaveBeenCalled()
	})

	it("retries network failures with the configured backoff and then succeeds", async () => {
		vi.mocked(uploadImage)
			.mockRejectedValueOnce(new TypeError("network"))
			.mockRejectedValueOnce(new TypeError("network"))
			.mockResolvedValueOnce(uploaded)

		await expect(uploadImageWithRetry(blob, options)).resolves.toBe(uploaded)
		expect(uploadImage).toHaveBeenCalledTimes(3)
		expect(vi.mocked(wait).mock.calls.map(([delay]) => delay)).toEqual([500, 1500])
	})

	it("gives up after the last retry and surfaces the failure", async () => {
		const failure = new TypeError("network")
		vi.mocked(uploadImage).mockRejectedValue(failure)

		await expect(uploadImageWithRetry(blob, options)).rejects.toBe(failure)
		expect(uploadImage).toHaveBeenCalledTimes(IMAGE_UPLOAD_LIMIT.retryDelaysMs.length + 1)
	})

	it("retries when the service is temporarily unavailable", async () => {
		vi.mocked(uploadImage)
			.mockRejectedValueOnce(problem(503, "UNAVAILABLE"))
			.mockResolvedValueOnce(uploaded)

		await expect(uploadImageWithRetry(blob, options)).resolves.toBe(uploaded)
	})

	it.each([
		["a validation error", problem(422, "VALIDATION_FAILED")],
		["an expired session", problem(401, "UNAUTHORIZED")],
		["a rate limit", problem(429, "TOO_MANY_REQUESTS")],
		["an internal error", problem(500, "INTERNAL_ERROR")],
		["an unknown error", new Error("boom")],
	])("does not retry %s", async (_label, failure) => {
		vi.mocked(uploadImage).mockRejectedValue(failure)

		await expect(uploadImageWithRetry(blob, options)).rejects.toBe(failure)
		expect(uploadImage).toHaveBeenCalledTimes(1)
	})

	it("stops retrying when the user cancels while it is waiting", async () => {
		const aborted = new DOMException("aborted", "AbortError")
		vi.mocked(uploadImage).mockRejectedValue(new TypeError("network"))
		vi.mocked(wait).mockRejectedValue(aborted)

		const failure = await uploadImageWithRetry(blob, options).catch((error: unknown) => error)

		expect(failure).toSatisfy(isAbortError)
		expect(uploadImage).toHaveBeenCalledTimes(1)
	})

	it("passes the same blob and options to every attempt", async () => {
		vi.mocked(uploadImage)
			.mockRejectedValueOnce(new TypeError("network"))
			.mockResolvedValueOnce(uploaded)

		await uploadImageWithRetry(blob, options)

		expect(vi.mocked(uploadImage).mock.calls).toEqual([
			[blob, options],
			[blob, options],
		])
	})
})
