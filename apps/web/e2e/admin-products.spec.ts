import { expect, test } from "./admin-fixture"
import { apiPath } from "./api"
import { pngPhoto } from "./photo-fixture"

const LARGE_PHOTO = pngPhoto("foto-besar.png", 2400, 1800, [200, 60, 40])
const SMALL_PHOTO = pngPhoto("foto-kecil.png", 800, 800, [30, 90, 200])

test("admin menambah, mengubah (dengan tinjau perubahan), mengatur stok, menghapus, dan memulihkan produk", async ({
	admin,
	request,
}) => {
	const name = `Produk Uji ${Date.now()}`
	await admin.goto("/products")
	await expect(admin.getByRole("heading", { name: "Produk", level: 1 })).toBeVisible()

	await admin.getByRole("main").getByRole("button", { name: "Tambah produk" }).click()
	const dialog = admin.getByRole("dialog")
	await expect(dialog.getByRole("heading", { name: "Tambah produk" })).toBeVisible()
	await expect(admin.getByRole("dialog")).toHaveCount(1)

	await dialog.getByLabel("Nama produk").fill(name)
	await dialog.getByRole("button", { name: /Pilih kategori/ }).click()
	await admin.getByRole("option", { name: "Fashion" }).click()
	await dialog.getByLabel("Harga (Rp)").fill("125000")
	await dialog.getByLabel("Stok awal").fill("7")
	await dialog.getByLabel("Deskripsi").fill("Produk dibuat oleh pengujian otomatis.")
	await dialog.locator('input[type="file"]').setInputFiles([LARGE_PHOTO, SMALL_PHOTO])
	await expect(dialog.getByText("2 dari 10 foto")).toBeVisible()
	await expect(dialog.getByText("Mengunggah")).toHaveCount(0)

	const thumbnails = dialog.getByRole("list", { name: "Daftar foto produk" }).locator("img")
	await expect(thumbnails).toHaveCount(2)
	const uploadedOrder = await thumbnails.evaluateAll((images) =>
		images.map((image) => image.getAttribute("src")),
	)
	expect(
		uploadedOrder.every((url) => /\/images\/uploads\/[0-9a-f]{64}\.webp$/.test(url ?? "")),
	).toBe(true)

	await expect(dialog.getByRole("img", { name: /^Foto \d dari 2$/ })).toBeVisible()
	await dialog.getByRole("button", { name: "Lihat foto 1, foto utama" }).click()
	await expect(dialog.getByRole("img", { name: "Foto 1 dari 2" })).toBeVisible()
	await expect(dialog.getByText("Foto utama")).toBeVisible()
	await dialog.getByRole("button", { name: "Foto berikutnya" }).click()
	await expect(dialog.getByText("2 / 2")).toBeVisible()
	await expect(dialog.getByRole("img", { name: "Foto 2 dari 2" })).toBeVisible()

	await dialog.getByRole("button", { name: "Geser foto 1 ke kanan" }).click()
	const reorderedUrls = await thumbnails.evaluateAll((images) =>
		images.map((image) => image.getAttribute("src")),
	)
	expect(reorderedUrls).toEqual([uploadedOrder[1], uploadedOrder[0]])

	await dialog.getByRole("button", { name: "Simpan produk" }).click()

	await expect(admin.getByText("Produk berhasil ditambahkan")).toBeVisible()
	await expect(dialog).toBeHidden()

	const created = await request.get(
		apiPath(`/api/v1/products?q=${encodeURIComponent(name)}&pageSize=10`),
	)
	const createdBody: { data: { id: string; imageUrls: string[]; stock: number }[] } =
		await created.json()
	expect(createdBody.data).toHaveLength(1)
	expect(createdBody.data[0]?.imageUrls).toEqual(reorderedUrls)
	expect(createdBody.data[0]?.stock).toBe(7)

	const savedUrls = createdBody.data[0]?.imageUrls ?? []
	const sizes: number[] = []
	for (const url of savedUrls) {
		const served = await request.get(url)
		expect(served.status()).toBe(200)
		expect(served.headers()["content-type"]).toBe("image/webp")
		const header = (await served.body()).subarray(0, 12).toString("ascii")
		expect(header.startsWith("RIFF")).toBe(true)
		expect(header.endsWith("WEBP")).toBe(true)
		sizes.push(
			await admin.evaluate(async (source) => {
				const image = new Image()
				image.src = source
				await image.decode()
				return Math.max(image.naturalWidth, image.naturalHeight)
			}, url),
		)
	}
	expect(sizes.sort((a, b) => a - b)).toEqual([800, 1600])

	await admin.goto(`/products?q=${encodeURIComponent(name)}`)
	const row = admin.getByRole("row").filter({ hasText: name })
	await expect(row).toBeVisible()

	await admin.getByRole("button", { name: `Ubah ${name}` }).click()
	const editDialog = admin.getByRole("dialog")
	await editDialog.getByLabel("Harga (Rp)").fill("150000")
	await expect(editDialog.getByText("2 dari 10 foto")).toBeVisible()
	await editDialog.getByRole("button", { name: "Hapus foto 2" }).click()
	await expect(editDialog.getByText("1 dari 10 foto")).toBeVisible()
	await editDialog.getByRole("button", { name: "Periksa perubahan" }).click()
	await expect(editDialog.getByRole("heading", { name: "Periksa perubahan" })).toBeVisible()
	await expect(editDialog.getByText("Harga (Rp)")).toBeVisible()
	await expect(editDialog.getByText("Foto produk")).toBeVisible()
	await expect(editDialog.getByText("2 foto")).toBeVisible()
	await expect(editDialog.getByText("1 foto")).toBeVisible()
	await editDialog.getByRole("button", { name: "Periksa lagi" }).click()
	await expect(editDialog.getByLabel("Harga (Rp)")).toHaveValue("150.000")
	await editDialog.getByRole("button", { name: "Periksa perubahan" }).click()
	await editDialog.getByRole("button", { name: "Ya, simpan" }).click()
	await expect(admin.getByText("Perubahan produk disimpan")).toBeVisible()
	await expect(row).toContainText("150.000")

	const afterEdit = await request.get(
		apiPath(`/api/v1/products?q=${encodeURIComponent(name)}&pageSize=10`),
	)
	const afterEditBody: { data: { id: string; imageUrls: string[] }[] } = await afterEdit.json()
	expect(afterEditBody.data[0]?.imageUrls).toEqual([reorderedUrls[0]])

	await admin.getByRole("button", { name: `Atur stok ${name}` }).click()
	const stockDialog = admin.getByRole("dialog")
	await stockDialog.getByRole("button", { name: "Simpan stok" }).click()
	await expect(stockDialog.getByText("Kolom ini wajib diisi")).toBeVisible()
	await stockDialog.getByLabel("Tambah atau kurangi stok").fill("5")
	await stockDialog.getByLabel("Alasan (opsional)").fill("Barang baru datang")
	await stockDialog.getByRole("button", { name: "Simpan stok" }).click()
	await expect(admin.getByText("Stok diperbarui")).toBeVisible()
	await expect(row).toContainText("12 pcs")

	await admin.getByRole("button", { name: `Hapus ${name}` }).click()
	await admin.getByRole("button", { name: `Ya, hapus ${name}` }).click()
	await expect(admin.getByText("Produk dihapus")).toBeVisible()
	await expect(row).toHaveCount(0)

	const hidden = await request.get(
		apiPath(`/api/v1/products?q=${encodeURIComponent(name)}&pageSize=10`),
	)
	const hiddenBody: { data: unknown[] } = await hidden.json()
	expect(hiddenBody.data).toHaveLength(0)

	await admin.goto(`/products?q=${encodeURIComponent(name)}&trashed=only`)
	await expect(row).toBeVisible()
	await row.getByRole("button", { name: "Pulihkan" }).click()
	await admin.getByRole("button", { name: "Pulihkan", exact: true }).last().click()
	await expect(admin.getByText("Produk dipulihkan")).toBeVisible()

	const restored = await request.get(
		apiPath(`/api/v1/products?q=${encodeURIComponent(name)}&pageSize=10`),
	)
	const restoredBody: { data: unknown[] } = await restored.json()
	expect(restoredBody.data).toHaveLength(1)

	await admin.goto(`/products?q=${encodeURIComponent(name)}`)
	await admin.getByRole("button", { name: `Hapus ${name}` }).click()
	await admin.getByRole("button", { name: `Ya, hapus ${name}` }).click()
	await expect(admin.getByRole("row").filter({ hasText: name })).toHaveCount(0)

	const cleaned = await request.get(
		apiPath(`/api/v1/products?q=${encodeURIComponent(name)}&pageSize=10`),
	)
	const cleanedBody: { data: unknown[] } = await cleaned.json()
	expect(cleanedBody.data).toHaveLength(0)
})
