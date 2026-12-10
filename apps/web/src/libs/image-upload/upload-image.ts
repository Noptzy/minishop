import type { components } from "@web/libs/api"
import { ApiProblemError, isProblem, readToken, type TProblem } from "@web/libs/api"
import { createAbortError } from "@web/libs/image-upload/abort-error"
import { IMAGE_UPLOAD_LIMIT } from "@web/libs/image-upload/image-upload-limits"
import { m } from "@web/libs/paraglide"

export type TUploadedImage = components["schemas"]["ProductImage"]

export type TUploadOptions = {
	signal: AbortSignal
	onProgress: (fraction: number) => void
}

const UPLOAD_PATH = "/v1/admin/product-images"
const SUCCESS_STATUS = 201

function uploadUrl(): string {
	return `${import.meta.env.VITE_API_URL ?? "/api"}${UPLOAD_PATH}`
}

function parseBody(request: XMLHttpRequest): unknown {
	try {
		return JSON.parse(request.responseText)
	} catch {
		return null
	}
}

function toProblem(request: XMLHttpRequest, body: unknown): TProblem {
	if (isProblem(body)) return body
	return {
		status: request.status,
		title: request.statusText,
		code: "INTERNAL_ERROR",
		requestId: request.getResponseHeader("X-Request-Id") ?? "",
	}
}

function isUploadedImage(value: unknown): value is TUploadedImage {
	return (
		typeof value === "object" && value !== null && "url" in value && typeof value.url === "string"
	)
}

function readUploaded(request: XMLHttpRequest): TUploadedImage {
	const body = parseBody(request)
	const failure = new ApiProblemError(toProblem(request, body), m.product_photo_upload_failed())
	if (request.status !== SUCCESS_STATUS) throw failure
	if (typeof body !== "object" || body === null || !("data" in body)) throw failure
	if (!isUploadedImage(body.data)) throw failure
	return body.data
}

export function uploadImage(blob: Blob, options: TUploadOptions): Promise<TUploadedImage> {
	return new Promise((resolve, reject) => {
		if (options.signal.aborted) {
			reject(createAbortError())
			return
		}
		const request = new XMLHttpRequest()
		const token = readToken()
		const onAbort = () => request.abort()
		const finish = () => options.signal.removeEventListener("abort", onAbort)

		request.open("POST", uploadUrl())
		request.timeout = IMAGE_UPLOAD_LIMIT.timeoutMs
		request.setRequestHeader("Accept", "application/json")
		if (token !== null) request.setRequestHeader("Authorization", `Bearer ${token}`)
		request.upload.onprogress = (event) => {
			if (event.lengthComputable) options.onProgress(event.loaded / event.total)
		}
		request.onload = () => {
			finish()
			try {
				resolve(readUploaded(request))
			} catch (error) {
				reject(error)
			}
		}
		request.onerror = () => {
			finish()
			reject(new TypeError("network"))
		}
		request.ontimeout = request.onerror
		request.onabort = () => {
			finish()
			reject(createAbortError())
		}

		options.signal.addEventListener("abort", onAbort, { once: true })

		const body = new FormData()
		body.append("image", blob, "photo")
		request.send(body)
	})
}
