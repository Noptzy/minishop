import { type AnyFormApi, FieldApi, FormApi } from "@tanstack/react-form"
import { applyServerFieldErrors } from "@web/components/ui/form/apply-server-field-errors"
import { ApiProblemError } from "@web/libs/api"
import { describe, expect, it } from "vitest"

function serverError(errors: { location: string; code: string }[]): ApiProblemError {
	return new ApiProblemError(
		{ status: 422, title: "x", code: "VALIDATION_FAILED", requestId: "r", errors },
		"x",
	)
}

function newForm(): AnyFormApi {
	const form = new FormApi({ defaultValues: { delta: "", reason: "" } })
	form.mount()
	for (const name of ["delta", "reason"] as const) new FieldApi({ form, name }).mount()
	return form as unknown as AnyFormApi
}

function serverMessage(form: AnyFormApi, field: string) {
	return form.getFieldMeta(field)?.errorMap.onServer
}

describe("applyServerFieldErrors", () => {
	it("puts the server message on the field it names", () => {
		const form = newForm()

		const applied = applyServerFieldErrors(
			form,
			serverError([{ location: "body.delta", code: "INSUFFICIENT_STOCK" }]),
		)

		expect(applied.delta).toMatch(/Stok tidak cukup/)
		expect(serverMessage(form, "delta")).toMatch(/Stok tidak cukup/)
		expect(serverMessage(form, "reason")).toBeUndefined()
	})

	it("drops the server message as soon as the person edits that field", () => {
		const form = newForm()
		applyServerFieldErrors(
			form,
			serverError([{ location: "body.delta", code: "INSUFFICIENT_STOCK" }]),
		)

		form.setFieldValue("delta", "-1")

		expect(serverMessage(form, "delta")).toBeUndefined()
	})

	it("keeps the message when a different field is edited", () => {
		const form = newForm()
		applyServerFieldErrors(
			form,
			serverError([{ location: "body.delta", code: "INSUFFICIENT_STOCK" }]),
		)

		form.setFieldValue("reason", "barang datang")

		expect(serverMessage(form, "delta")).toMatch(/Stok tidak cukup/)
	})

	it("shows the same message again when the server rejects a second time", () => {
		const form = newForm()
		const problem = serverError([{ location: "body.delta", code: "INSUFFICIENT_STOCK" }])
		applyServerFieldErrors(form, problem)
		form.setFieldValue("delta", "-1")

		applyServerFieldErrors(form, problem)

		expect(serverMessage(form, "delta")).toMatch(/Stok tidak cukup/)
		form.setFieldValue("delta", "-2")
		expect(serverMessage(form, "delta")).toBeUndefined()
	})

	it("ignores an error that is not a field problem", () => {
		const form = newForm()

		expect(applyServerFieldErrors(form, new Error("boom"))).toEqual({})
		expect(applyServerFieldErrors(form, null)).toEqual({})
		expect(serverMessage(form, "delta")).toBeUndefined()
	})

	it("ignores a location that is not in the body", () => {
		const form = newForm()

		const applied = applyServerFieldErrors(
			form,
			serverError([{ location: "query.page", code: "INTEGER" }]),
		)

		expect(applied).toEqual({})
	})
})
