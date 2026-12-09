import { expect, test } from "./admin-fixture"

test("admin menambah, mengubah (dengan tinjau perubahan), mengatur stok, menghapus, dan memulihkan produk", async ({
	admin,
	request,
}) => {
	const name = `Produk Uji ${Date.now()}`
	await admin.goto("/products")
	await expect(admin.getByRole("heading", { name: "Produk", level: 1 })).toBeVisible()

	await admin.getByRole("button", { name: "Tambah produk" }).click()
	const dialog = admin.getByRole("dialog")
	await expect(dialog.getByRole("heading", { name: "Tambah produk" })).toBeVisible()
	await expect(admin.getByRole("dialog")).toHaveCount(1)

	await dialog.getByLabel("Nama produk").fill(name)
	await dialog.getByRole("button", { name: /Pilih kategori/ }).click()
	await admin.getByRole("option", { name: "Fashion" }).click()
	await dialog.getByLabel("Harga (Rp)").fill("125000")
	await dialog.getByLabel("Stok awal").fill("7")
	await dialog.getByLabel("Deskripsi").fill("Produk dibuat oleh pengujian otomatis.")
	await dialog
		.getByLabel("Tautan foto (opsional)")
		.fill("https://example.com/foto-1.webp\nhttps://example.com/foto-2.webp")
	await dialog.getByRole("button", { name: "Simpan produk" }).click()

	await expect(admin.getByText("Produk berhasil ditambahkan")).toBeVisible()
	await expect(dialog).toBeHidden()

	const created = await request.get(`/api/v1/products?q=${encodeURIComponent(name)}&pageSize=10`)
	const createdBody: { data: { id: string; imageUrls: string[]; stock: number }[] } =
		await created.json()
	expect(createdBody.data).toHaveLength(1)
	expect(createdBody.data[0]?.imageUrls).toHaveLength(2)
	expect(createdBody.data[0]?.stock).toBe(7)

	await admin.goto(`/products?q=${encodeURIComponent(name)}`)
	const row = admin.getByRole("row").filter({ hasText: name })
	await expect(row).toBeVisible()

	await admin.getByRole("button", { name: `Ubah ${name}` }).click()
	const editDialog = admin.getByRole("dialog")
	await editDialog.getByLabel("Harga (Rp)").fill("150000")
	await editDialog.getByRole("button", { name: "Periksa perubahan" }).click()
	await expect(editDialog.getByRole("heading", { name: "Periksa perubahan" })).toBeVisible()
	await expect(editDialog.getByText("Harga (Rp)")).toBeVisible()
	await editDialog.getByRole("button", { name: "Periksa lagi" }).click()
	await expect(editDialog.getByLabel("Harga (Rp)")).toHaveValue("150000")
	await editDialog.getByRole("button", { name: "Periksa perubahan" }).click()
	await editDialog.getByRole("button", { name: "Ya, simpan" }).click()
	await expect(admin.getByText("Perubahan produk disimpan")).toBeVisible()
	await expect(row).toContainText("150.000")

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

	const hidden = await request.get(`/api/v1/products?q=${encodeURIComponent(name)}&pageSize=10`)
	const hiddenBody: { data: unknown[] } = await hidden.json()
	expect(hiddenBody.data).toHaveLength(0)

	await admin.goto(`/products?q=${encodeURIComponent(name)}&trashed=only`)
	await expect(row).toBeVisible()
	await row.getByRole("button", { name: "Pulihkan" }).click()
	await admin.getByRole("button", { name: "Pulihkan", exact: true }).last().click()
	await expect(admin.getByText("Produk dipulihkan")).toBeVisible()

	const restored = await request.get(`/api/v1/products?q=${encodeURIComponent(name)}&pageSize=10`)
	const restoredBody: { data: unknown[] } = await restored.json()
	expect(restoredBody.data).toHaveLength(1)
})
