import type { DropItem } from "react-aria-components"

export async function dropItemsToFiles(items: DropItem[]): Promise<File[]> {
	const fileItems = items.filter((item) => item.kind === "file")
	return Promise.all(fileItems.map((item) => item.getFile()))
}
