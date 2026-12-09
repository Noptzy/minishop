import { ApiProblemError, clearToken, saveToken } from "@web/libs/api"
import { isAbortError } from "@web/libs/image-upload/abort-error"
import { uploadImage } from "@web/libs/image-upload/upload-image"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

class FakeXhr {
	static last: FakeXhr
	method = ""
	url = ""
	timeout = 0
	headers: Record<string, string> = {}
	body: FormData | null = null
	status = 0
	statusText = ""
	responseText = ""
	upload: { onprogress: ((event: ProgressEvent) => void) | null } = { onprogress: null }
	onload: (() => void) | null = null
	onerror: (() => void) | null = null
	ontimeout: (() => void) | null = null
	onabort: (() => void) | null = null

	constructor() {
		FakeXhr.last = this
	}

	open(method: string, url: string) {
		this.method = method
		this.url = url
	}

	setRequestHeader(name: string, value: string) {
		this.headers[name] = value
	}

	getResponseHeader() {
		return null
	}

	send(body: FormData) {
		this.body = body
	}

	abort() {
		this.onabort?.()
	}

	respond(status: number, text: string) {
		this.status = status
		this.responseText = text
		this.onload?.()
	}
}

function start(signal = new AbortController().signal, onProgress = vi.fn()) {
	return uploadImage(new Blob(["photo"], { type: "image/webp" }), { signal, onProgress })
}

describe("uploadImage", () => {
	beforeEach(() => {
		vi.stubGlobal("XMLHttpRequest", FakeXhr)
		clearToken()
	})

	afterEach(() => {
		vi.unstubAllGlobals()
	})

	it("posts the photo as multipart form data to the upload endpoint with the admin token", async () => {
		saveToken("admin-token-1")

		const pending = start()
		FakeXhr.last.respond(
			201,
			JSON.stringify({
				data: { url: "https://shop.test/a.webp", width: 10, height: 10, bytes: 5 },
			}),
		)

		await expect(pending).resolves.toMatchObject({ url: "https://shop.test/a.webp" })
		expect(FakeXhr.last.method).toBe("POST")
		expect(FakeXhr.last.url).toBe("/api/v1/admin/product-images")
		expect(FakeXhr.last.headers.Authorization).toBe("Bearer admin-token-1")
		expect(FakeXhr.last.headers.Accept).toBe("application/json")
		expect(FakeXhr.last.body?.get("image")).toBeInstanceOf(Blob)
		expect(FakeXhr.last.timeout).toBe(60_000)
	})

	it("sends no authorization header when there is no session", async () => {
		const pending = start()
		FakeXhr.last.respond(201, JSON.stringify({ data: { url: "https://shop.test/a.webp" } }))
		await pending

		expect(FakeXhr.last.headers.Authorization).toBeUndefined()
	})

	it("reports progress as a fraction and ignores progress it cannot measure", async () => {
		const onProgress = vi.fn()
		const pending = start(new AbortController().signal, onProgress)

		FakeXhr.last.upload.onprogress?.({
			lengthComputable: true,
			loaded: 25,
			total: 100,
		} as ProgressEvent)
		FakeXhr.last.upload.onprogress?.({
			lengthComputable: false,
			loaded: 50,
			total: 0,
		} as ProgressEvent)
		FakeXhr.last.respond(201, JSON.stringify({ data: { url: "https://shop.test/a.webp" } }))
		await pending

		expect(onProgress).toHaveBeenCalledTimes(1)
		expect(onProgress).toHaveBeenCalledWith(0.25)
	})

	it("turns a validation problem into an api problem error that keeps its field codes", async () => {
		const pending = start()
		const problem = {
			status: 422,
			title: "Unprocessable Entity",
			code: "VALIDATION_FAILED",
			requestId: "req-1",
			errors: [{ location: "body.image", code: "MIMETYPES" }],
		}
		FakeXhr.last.respond(422, JSON.stringify(problem))

		const failure = await pending.catch((error: unknown) => error)

		expect(failure).toBeInstanceOf(ApiProblemError)
		expect(failure).toMatchObject({ problem })
	})

	it("treats a server error that is not json as an internal error without leaking its body", async () => {
		const pending = start()
		FakeXhr.last.respond(502, "<html>secret proxy detail</html>")

		const failure = await pending.catch((error: unknown) => error)

		expect(failure).toBeInstanceOf(ApiProblemError)
		expect(failure).toMatchObject({ problem: { status: 502, code: "INTERNAL_ERROR" } })
		expect(JSON.stringify(failure)).not.toContain("secret proxy detail")
	})

	it.each([
		["a created response with no data", 201, "{}"],
		["a created response with a url that is not text", 201, JSON.stringify({ data: { url: 5 } })],
		["a created response that is not json", 201, "oops"],
		[
			"a success status other than created",
			200,
			JSON.stringify({ data: { url: "https://shop.test/a.webp" } }),
		],
	])("rejects %s", async (_label, status, body) => {
		const pending = start()
		FakeXhr.last.respond(status, body)

		await expect(pending).rejects.toBeInstanceOf(ApiProblemError)
	})

	it("fails with a type error when the network drops", async () => {
		const pending = start()
		FakeXhr.last.onerror?.()

		await expect(pending).rejects.toBeInstanceOf(TypeError)
	})

	it("fails with a type error when the request times out", async () => {
		const pending = start()
		FakeXhr.last.ontimeout?.()

		await expect(pending).rejects.toBeInstanceOf(TypeError)
	})

	it("aborts the request and rejects when the signal fires mid-upload", async () => {
		const controller = new AbortController()
		const pending = start(controller.signal)

		controller.abort()

		await expect(pending).rejects.toSatisfy(isAbortError)
	})

	it("never opens a request when the signal is already aborted", async () => {
		const controller = new AbortController()
		controller.abort()

		await expect(start(controller.signal)).rejects.toSatisfy(isAbortError)
	})
})
