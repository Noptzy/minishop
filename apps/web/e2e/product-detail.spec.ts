import { expect, test } from "@playwright/test"
import { listProducts, readProduct } from "./api"

test("detail produk: galeri bergeser, ulasan divalidasi lalu terkirim dan rata-rata berubah", async ({
	page,
	request,
}) => {
	const product = (await listProducts(request)).find((candidate) => candidate.imageUrls.length >= 2)
	expect(product, "a product with a gallery").toBeDefined()
	if (product === undefined) return

	await page.goto(`/produk/${product.id}`)
	await expect(page.getByRole("heading", { level: 1, name: product.name })).toBeVisible()

	await expect(page.getByText(/^1 \/ \d$/)).toBeVisible()
	const gallery = page.getByRole("img", { name: /, foto \d+ dari \d+$/ }).first()
	await gallery.hover()
	await expect(page.getByTestId("zoom-lens")).toHaveCSS("opacity", "1")
	await page.mouse.move(0, 0)
	await expect(page.getByTestId("zoom-lens")).toHaveCSS("opacity", "0")
	await page.getByRole("button", { name: "Foto berikutnya" }).click()
	await expect(page.getByText(/^2 \/ \d$/)).toBeVisible()
	await page.getByRole("button", { name: "Tampilkan foto 1" }).click()
	await expect(page.getByText(/^1 \/ \d$/)).toBeVisible()

	await expect(page.getByRole("heading", { name: "Ulasan pembeli" })).toBeVisible()
	await page.getByRole("button", { name: "Bintang 5" }).click()
	await expect(page).toHaveURL(/rating=5/)
	await page.getByRole("button", { name: "Semua", exact: true }).click()
	await expect(page.getByRole("button", { name: "Terbaru" })).toHaveAttribute(
		"aria-pressed",
		"true",
	)
	await page.getByRole("button", { name: "Bintang tertinggi" }).click()
	await expect(page).toHaveURL(/reviewSort=highest/)
	await expect(page.getByRole("button", { name: "Bintang tertinggi" })).toHaveAttribute(
		"aria-pressed",
		"true",
	)
	await page.getByRole("button", { name: "Bintang terendah" }).click()
	await expect(page).toHaveURL(/reviewSort=lowest/)
	await page.getByRole("button", { name: "Terbaru" }).click()
	await expect(page).toHaveURL(/reviewSort=newest/)

	await page.getByRole("button", { name: "Kirim ulasan" }).click()
	await expect(page.getByText("Pilih jumlah bintang")).toBeVisible()
	await expect(page.getByText("Kolom ini wajib diisi")).toBeVisible()

	const author = `Penguji ${Date.now()}`
	const comment = `Ulasan otomatis dari ${author}`
	await page.getByRole("button", { name: "Beri 4 bintang" }).click()
	await page.getByLabel("Nama", { exact: true }).fill(author)
	await page.getByLabel("Ulasan (opsional)").fill(comment)
	await page.getByRole("button", { name: "Kirim ulasan" }).click()

	await expect(page.getByText("Terima kasih atas ulasanmu")).toBeVisible()
	await expect(page.getByText(author, { exact: true })).toBeVisible()
	await expect(page.getByRole("paragraph").filter({ hasText: comment })).toBeVisible()
	await expect(page.getByLabel("Nama", { exact: true })).toHaveValue("")
	await expect(page.getByLabel("Ulasan (opsional)")).toHaveValue("")
	await expect(page.getByRole("button", { name: "Beri 4 bintang" })).toHaveAttribute(
		"aria-pressed",
		"false",
	)
	await expect(page.getByRole("button", { name: "Kirim ulasan" })).toBeEnabled()

	const after = await readProduct(request, product.id)
	expect(after.ratingCount).toBe(product.ratingCount + 1)
})
