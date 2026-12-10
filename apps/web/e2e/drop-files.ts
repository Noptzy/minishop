import { mkdirSync, writeFileSync } from "node:fs"
import { dirname } from "node:path"
import type { Locator, Page } from "@playwright/test"

const COPY_OPERATION = 1

export async function dropFileOn(page: Page, target: Locator, path: string, content: Buffer) {
	mkdirSync(dirname(path), { recursive: true })
	writeFileSync(path, content)

	const box = await target.boundingBox()
	if (box === null) throw new Error("drop target is not visible")
	const x = box.x + box.width / 2
	const y = box.y + box.height / 2
	const data = { items: [], files: [path], dragOperationsMask: COPY_OPERATION }
	const session = await page.context().newCDPSession(page)

	await session.send("Input.dispatchDragEvent", { type: "dragEnter", x, y, data })
	await session.send("Input.dispatchDragEvent", { type: "dragOver", x, y, data })
	await session.send("Input.dispatchDragEvent", { type: "drop", x, y, data })
	await session.detach()
}
