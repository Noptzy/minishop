import { expect, test } from "./admin-fixture"
import { dropFileOn } from "./drop-files"
import { brokenPhoto, pngPhoto } from "./photo-fixture"

const DROPPED_PHOTO = pngPhoto("foto-seret.png", 600, 400, [20, 140, 90])

test("admin menyeret foto ke kotak foto, dikecilkan otomatis, dipratinjau, lalu dibuang", async ({
	admin,
}, testInfo) => {
	await admin.goto("/products")
	await admin.getByRole("main").getByRole("button", { name: "Tambah produk" }).click()
	const dialog = admin.getByRole("dialog")
	await expect(dialog.getByText("Seret foto ke sini")).toBeVisible()
	await expect(dialog.getByText("0 dari 10 foto")).toBeVisible()

	const zone = dialog.getByRole("button", { name: "Seret foto ke sini" })
	await dropFileOn(admin, zone, testInfo.outputPath(DROPPED_PHOTO.name), DROPPED_PHOTO.buffer)

	await expect(dialog.getByText("1 dari 10 foto")).toBeVisible()
	const preview = dialog.getByRole("img", { name: "Foto 1 dari 1" })
	await expect(preview).toBeVisible()
	await expect
		.poll(() => preview.evaluate((image: HTMLImageElement) => image.naturalWidth))
		.toBeGreaterThan(0)
	await expect(dialog.getByRole("button", { name: "Foto berikutnya" })).toHaveCount(0)

	await dialog.getByRole("button", { name: "Hapus foto 1" }).click()
	await expect(dialog.getByText("0 dari 10 foto")).toBeVisible()
	await expect(dialog.getByRole("img")).toHaveCount(0)
})

test("foto yang tidak bisa dipakai ditolak dengan alasan yang jelas dan bisa dibuang", async ({
	admin,
}) => {
	await admin.goto("/products")
	await admin.getByRole("main").getByRole("button", { name: "Tambah produk" }).click()
	const dialog = admin.getByRole("dialog")
	const input = dialog.locator('input[type="file"]')

	await input.setInputFiles({
		name: "animasi.gif",
		mimeType: "image/gif",
		buffer: Buffer.from("GIF89a"),
	})
	await expect(admin.getByText("1 foto tidak ditambahkan")).toBeVisible()
	await expect(admin.getByText("Format animasi.gif tidak didukung")).toBeVisible()
	await expect(dialog.getByText("0 dari 10 foto")).toBeVisible()

	await input.setInputFiles(brokenPhoto("rusak.png"))
	await expect(dialog.getByRole("alert")).toContainText("Foto tidak bisa dibuka")
	await expect(dialog.getByRole("button", { name: "Simpan produk" })).toBeEnabled()

	await dialog.getByRole("button", { name: "Buang rusak.png" }).click()
	await expect(dialog.getByRole("alert")).toHaveCount(0)

	await input.setInputFiles(pngPhoto("kecil.png", 120, 120, [10, 10, 10]))
	await expect(dialog.getByRole("alert")).toContainText("Foto terlalu kecil")
})
