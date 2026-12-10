import { ApiProblemError } from "@web/libs/api"
import {
	COMPRESSION_FAILURE,
	ImageCompressionError,
} from "@web/libs/image-upload/compression-error"
import { imageFailureMessage, rejectionMessage } from "@web/libs/image-upload/image-failure-message"
import { IMAGE_REJECTION } from "@web/libs/image-upload/validate-image-file"
import { m } from "@web/libs/paraglide"
import { describe, expect, it } from "vitest"

function problem(
	status: number,
	code: string,
	errors: Array<{ location: string; code: string }> = [],
) {
	return new ApiProblemError(
		{ status, title: "secret title", code, requestId: "req-9", errors } as never,
		"secret fallback",
	)
}

describe("rejectionMessage", () => {
	it("names the file that was refused and why", () => {
		expect(rejectionMessage(IMAGE_REJECTION.unsupportedType, "kopi.gif")).toBe(
			m.photo_error_unsupported({ name: "kopi.gif" }),
		)
		expect(rejectionMessage(IMAGE_REJECTION.empty, "kosong.png")).toContain("kosong.png")
		expect(rejectionMessage(IMAGE_REJECTION.tooLarge, "besar.jpg")).toContain("25 MB")
	})

	it("keeps a very long file name intact instead of cutting the reason off", () => {
		const name = `${"a".repeat(200)}.gif`

		expect(rejectionMessage(IMAGE_REJECTION.unsupportedType, name)).toContain(name)
	})
})

describe("imageFailureMessage", () => {
	it.each([
		[COMPRESSION_FAILURE.unreadable, m.photo_error_unreadable()],
		[COMPRESSION_FAILURE.tooSmall, m.photo_error_too_small({ pixels: 200 })],
		[COMPRESSION_FAILURE.encodeFailed, m.photo_error_encode()],
		[COMPRESSION_FAILURE.outputTooLarge, m.photo_error_output_too_large()],
	])("explains the compression failure %s in plain Indonesian", (failure, expected) => {
		expect(imageFailureMessage(new ImageCompressionError(failure))).toBe(expected)
	})

	it("explains a server refusal of the file type", () => {
		const error = problem(422, "VALIDATION_FAILED", [{ location: "body.image", code: "MIMETYPES" }])

		expect(imageFailureMessage(error)).toBe(m.photo_error_server_type())
	})

	it.each(["DIMENSIONS", "MAX"])("explains a server refusal of the size (%s)", (code) => {
		const error = problem(422, "VALIDATION_FAILED", [{ location: "body.image", code }])

		expect(imageFailureMessage(error)).toBe(m.photo_error_server_size())
	})

	it("falls back to the generic validation text for any other field code", () => {
		const error = problem(422, "VALIDATION_FAILED", [{ location: "body.image", code: "REQUIRED" }])

		expect(imageFailureMessage(error)).toBe(m.error_validation())
	})

	it("ignores field errors that belong to another field", () => {
		const error = problem(422, "VALIDATION_FAILED", [{ location: "body.name", code: "MIMETYPES" }])

		expect(imageFailureMessage(error)).toBe(m.error_validation())
	})

	it("says the network is the problem when the connection drops", () => {
		expect(imageFailureMessage(new TypeError("network"))).toBe(m.error_network())
	})

	it("says the session expired on a 401", () => {
		expect(imageFailureMessage(problem(401, "UNAUTHORIZED"))).toBe(m.error_session_expired())
	})

	it("asks to wait on a rate limit", () => {
		expect(imageFailureMessage(problem(429, "TOO_MANY_REQUESTS"))).toBe(m.error_too_many_requests())
	})

	it.each([problem(500, "INTERNAL_ERROR"), new Error("SQLSTATE[23505] secret"), "boom", null])(
		"never shows server or internal text for %j",
		(error) => {
			const message = imageFailureMessage(error)

			expect(message).toBe(m.error_generic())
			expect(message).not.toMatch(/secret|SQLSTATE|req-9/)
		},
	)
})
