import { ApiProblemError } from "@web/libs/api"
import { fieldErrorMessage, toFieldErrors, toFieldName } from "@web/libs/errors/field-errors"
import { FIELD_ERROR_CODE } from "@web/libs/errors/problem-codes"
import { describe, expect, it } from "vitest"

function validationError(errors: { location: string; code: string }[]): ApiProblemError {
	return new ApiProblemError(
		{ status: 422, title: "x", code: "VALIDATION_FAILED", requestId: "r", errors },
		"x",
	)
}

describe("toFieldName", () => {
	it.each([
		["body.email", "email"],
		["body.imageUrls.0", "imageUrls"],
		["body.items.0.quantity", "items"],
	])("maps %s to %s", (location, expected) => {
		expect(toFieldName(location)).toBe(expected)
	})

	it.each(["header.Idempotency-Key", "query.page", "", "body.", "email"])(
		"returns null for %j",
		(location) => {
			expect(toFieldName(location)).toBeNull()
		},
	)
})

describe("fieldErrorMessage", () => {
	it.each(Object.values(FIELD_ERROR_CODE))("has Indonesian copy for %s", (code) => {
		expect(fieldErrorMessage(code).length).toBeGreaterThan(5)
	})

	it("explains a stock change that would go below zero instead of the generic message", () => {
		const message = fieldErrorMessage(FIELD_ERROR_CODE.insufficientStock)

		expect(message).toMatch(/Stok tidak cukup/)
		expect(message).not.toBe(fieldErrorMessage("SOMETHING_NEW"))
	})

	it("uses a generic message for an unknown code", () => {
		expect(fieldErrorMessage("SOMETHING_NEW")).toBe(fieldErrorMessage("ANOTHER_NEW"))
	})
})

describe("toFieldErrors", () => {
	it("maps each body location to its field", () => {
		const errors = toFieldErrors(
			validationError([
				{ location: "body.email", code: FIELD_ERROR_CODE.email },
				{ location: "body.price", code: FIELD_ERROR_CODE.integer },
			]),
		)

		expect(Object.keys(errors)).toEqual(["email", "price"])
	})

	it("keeps the first message when one field has several errors", () => {
		const errors = toFieldErrors(
			validationError([
				{ location: "body.imageUrls.0", code: FIELD_ERROR_CODE.url },
				{ location: "body.imageUrls.1", code: FIELD_ERROR_CODE.distinct },
			]),
		)

		expect(errors.imageUrls).toBe(fieldErrorMessage(FIELD_ERROR_CODE.url))
	})

	it("ignores errors that do not belong to a body field", () => {
		expect(
			toFieldErrors(validationError([{ location: "header.Idempotency-Key", code: "REQUIRED" }])),
		).toEqual({})
	})

	it("returns nothing when the problem has no errors list", () => {
		const error = new ApiProblemError(
			{ status: 409, title: "x", code: "CONFLICT", requestId: "r" },
			"x",
		)

		expect(toFieldErrors(error)).toEqual({})
	})

	it.each([new Error("x"), null, undefined, "x"])("returns nothing for %j", (value) => {
		expect(toFieldErrors(value)).toEqual({})
	})
})
