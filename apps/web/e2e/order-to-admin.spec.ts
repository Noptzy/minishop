import { expect, test } from "@playwright/test"
import { openAdminContext } from "./admin-session"
import { listProducts, readProduct } from "./api"

test("pembeli memesan lewat toko, lalu admin melihat pesanan dan stok yang berkurang", async ({
	page,
	browser,
	request,
}) => {
	const buyer = `Pembeli E2E ${Date.now()}`
	const product = (await listProducts(request)).find((candidate) => candidate.stock >= 3)
	expect(product, "a product with enough stock to order").toBeDefined()
	if (product === undefined) return

	await page.goto("/")
	await expect(page.getByRole("heading", { level: 1 })).toContainText("Belanja barang pilihan")
	await page.getByRole("link", { name: "Belanja sekarang" }).first().click()
	await expect(page.getByRole("heading", { name: "Semua produk" })).toBeVisible()

	await page.getByRole("searchbox", { name: "Cari produk" }).first().fill(product.name.slice(0, 12))
	await expect(page).toHaveURL(/q=/)
	await page.getByRole("link", { name: product.name }).first().click()
	await expect(page.getByRole("heading", { level: 1, name: product.name })).toBeVisible()

	await page.getByRole("button", { name: "Tambah jumlah" }).click()
	await page.getByRole("button", { name: "Tambah ke keranjang" }).click()
	await expect(page.getByRole("link", { name: "Keranjang, 2 barang" })).toBeVisible()

	await page.getByRole("link", { name: "Keranjang, 2 barang" }).click()
	await expect(page.getByRole("heading", { name: "Keranjang belanja" })).toBeVisible()
	await expect(page.getByText(product.name).first()).toBeVisible()

	await page.getByLabel("Nama penerima").fill(buyer)
	await page.getByLabel("Nomor telepon").fill("081234567890")
	await page.getByLabel("Alamat lengkap").fill("Jl. Pengujian No. 7, Jakarta Selatan")
	await page.getByRole("button", { name: "Pesan sekarang" }).click()

	await expect(page.getByRole("heading", { name: "Pesananmu sudah kami terima" })).toBeVisible()
	const code = ((await page.getByTestId("order-code").textContent()) ?? "").trim()
	expect(code).toMatch(/^[0-9A-Z]{8}$/)
	await expect(page.getByRole("link", { name: "Keranjang, 0 barang" })).toBeVisible()

	const after = await readProduct(request, product.id)
	expect(after.stock).toBe(product.stock - 2)
	expect(after.soldCount).toBe(product.soldCount + 2)

	const adminContext = await openAdminContext(browser)
	const admin = await adminContext.newPage()

	await admin.goto(`/orders?q=${encodeURIComponent(buyer)}`)
	const row = admin.getByRole("row").filter({ hasText: buyer })
	await expect(row).toBeVisible()
	await expect(row).toContainText(code)
	await row.click()
	await expect(admin.getByRole("heading", { name: `Pesanan ${code}` })).toBeVisible()
	await expect(admin.getByText(product.name).first()).toBeVisible()
	await expect(admin.getByText("Jl. Pengujian No. 7, Jakarta Selatan")).toBeVisible()

	await adminContext.close()
})
