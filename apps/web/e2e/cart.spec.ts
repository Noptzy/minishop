import { expect, test } from "@playwright/test"
import { listProducts } from "./api"

test("keranjang: jumlah dibatasi stok, tetap ada setelah dimuat ulang, bisa dihapus", async ({
	page,
	request,
}) => {
	const product = (await listProducts(request)).find(
		(candidate) => candidate.stock >= 2 && candidate.stock <= 20,
	)
	expect(product, "a product with limited stock").toBeDefined()
	if (product === undefined) return

	await page.goto(`/produk/${product.id}`)
	await expect(page.getByRole("heading", { level: 1, name: product.name })).toBeVisible()

	const more = page.getByRole("button", { name: "Tambah jumlah" })
	for (let click = 0; click < product.stock + 3; click += 1) {
		if (await more.isDisabled()) break
		await more.click()
	}
	await expect(more).toBeDisabled()
	await page.getByRole("button", { name: "Tambah ke keranjang" }).click()
	await expect(page.getByRole("link", { name: `Keranjang, ${product.stock} barang` })).toBeVisible()

	await page.getByRole("button", { name: "Tambah ke keranjang" }).click()
	await expect(page.getByText("Jumlah sudah maksimal")).toBeVisible()
	await expect(page.getByRole("link", { name: `Keranjang, ${product.stock} barang` })).toBeVisible()

	await page.goto("/keranjang")
	await expect(page.getByRole("heading", { name: "Keranjang belanja" })).toBeVisible()
	await page.reload()
	await expect(page.getByText(product.name).first()).toBeVisible()
	await expect(page.getByRole("button", { name: "Tambah jumlah" })).toBeDisabled()

	await page.getByRole("button", { name: `Hapus ${product.name} dari keranjang` }).click()
	await expect(page.getByText("Keranjangmu masih kosong")).toBeVisible()
	await page.reload()
	await expect(page.getByText("Keranjangmu masih kosong")).toBeVisible()
})

test("keranjang: data penerima yang kosong ditolak dengan pesan yang ramah", async ({
	page,
	request,
}) => {
	const product = (await listProducts(request)).find((candidate) => candidate.stock >= 1)
	expect(product).toBeDefined()
	if (product === undefined) return

	await page.goto(`/produk/${product.id}`)
	await page.getByRole("button", { name: "Tambah ke keranjang" }).click()
	await page.goto("/keranjang")
	await page.getByRole("button", { name: "Pesan sekarang" }).click()

	await expect(page.getByText("Kolom ini wajib diisi").first()).toBeVisible()
	await expect(page).toHaveURL(/\/keranjang/)

	await page.getByLabel("Nomor telepon").fill("abc-telepon")
	await expect(page.getByText(/hanya boleh berisi angka/)).toBeVisible()
})
