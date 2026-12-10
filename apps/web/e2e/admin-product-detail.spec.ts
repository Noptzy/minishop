import { expect, test } from "./admin-fixture"
import { listProducts } from "./api"

test("rincian produk menampilkan penjualan, ulasan, pesanan, dan riwayat dalam tab", async ({
	admin,
	request,
}) => {
	const products = await listProducts(request)
	const product = products.find((item) => item.ratingCount > 1 && item.soldCount > 0)
	expect(product).toBeDefined()
	if (product === undefined) return

	await admin.goto("/products")
	const firstName = admin.getByRole("rowgroup").last().getByRole("link").first()
	const firstLabel = (await firstName.textContent()) ?? ""
	await firstName.click()
	await expect(admin).toHaveURL(/\/products\/[0-9a-z]{26}(\?|$)/)
	await expect(admin.getByRole("heading", { level: 1, name: firstLabel })).toBeVisible()

	await admin.goto(`/products/${product.id}`)
	await expect(admin.getByRole("heading", { level: 1, name: product.name })).toBeVisible()
	const trail = admin.getByRole("navigation", { name: "Jejak halaman" })
	await expect(trail.getByRole("button", { name: "Produk", exact: true })).toBeVisible()
	await expect(trail.getByText("Rincian produk")).toBeVisible()
	for (const label of ["Harga", "Stok", "Terjual", "Rating"]) {
		await expect(admin.getByRole("term").filter({ hasText: label })).toBeVisible()
	}
	await expect(admin.getByRole("tab", { name: /Ringkasan/ })).toHaveAttribute(
		"aria-selected",
		"true",
	)
	for (const label of ["Pendapatan", "Barang terjual", "Pesanan"]) {
		await expect(admin.getByRole("heading", { name: label, exact: true })).toBeVisible()
	}
	await admin.getByRole("radio", { name: "7 hari" }).click()
	await expect(admin).toHaveURL(/range=7d/)
	await expect(admin.getByText("vs 7 hari sebelumnya").first()).toBeVisible()

	await admin.getByRole("tab", { name: /Ulasan/ }).click()
	await expect(admin).toHaveURL(/tab=reviews/)
	const bars = admin.getByRole("list", { name: "Saring ulasan berdasarkan bintang" })
	await expect(bars.getByRole("listitem")).toHaveCount(5)
	await expect(admin.getByRole("heading", { name: "Semua ulasan" })).toBeVisible()
	await bars.getByRole("button", { name: /^Tampilkan ulasan bintang 5/ }).click()
	await expect(admin).toHaveURL(/rating=5/)
	await expect(admin.getByRole("heading", { name: "Ulasan bintang 5" })).toBeVisible()
	const reviewStars = admin.getByRole("listitem").getByRole("img", { name: /dari 5 bintang$/ })
	await expect
		.poll(async () =>
			(
				await reviewStars.evaluateAll((items) =>
					items.map((item) => item.getAttribute("aria-label")),
				)
			).every((label) => label === "5 dari 5 bintang"),
		)
		.toBe(true)
	expect(await reviewStars.count()).toBeGreaterThan(0)
	await admin.getByRole("button", { name: "Tampilkan semua ulasan" }).click()
	await expect(admin).not.toHaveURL(/rating=/)

	await admin.reload()
	await expect(admin.getByRole("tab", { name: /Ulasan/ })).toHaveAttribute("aria-selected", "true")

	await admin.getByRole("tab", { name: "Pesanan" }).click()
	await expect(admin).toHaveURL(/tab=orders/)
	await expect(admin.getByRole("heading", { name: "Pesanan berisi produk ini" })).toBeVisible()
	await admin
		.getByRole("link", { name: /^Buka Pesanan #/ })
		.first()
		.click()
	await expect(admin).toHaveURL(/\/orders\/[0-9a-z]+/)
	await expect(admin.getByRole("heading", { name: "Barang yang dipesan" })).toBeVisible()
	await admin.goBack()

	await admin.getByRole("tab", { name: "Riwayat" }).click()
	await expect(admin).toHaveURL(/tab=history/)
	await expect(admin.getByRole("heading", { name: "Riwayat perubahan" })).toBeVisible()
})

test("produk terlaris di dasbor membuka rincian produknya", async ({ admin }) => {
	await admin.goto("/dashboard")
	const best = admin.getByRole("list", { name: "Produk terlaris" }).getByRole("link").first()
	await best.scrollIntoViewIfNeeded()
	const name = (await best.textContent()) ?? ""
	await best.click()
	await expect(admin).toHaveURL(/\/products\/[0-9a-z]{26}/)
	await expect(admin.getByRole("heading", { level: 1, name })).toBeVisible()
})

test("alamat rincian yang diubah tangan tetap terbuka dengan pilihan bawaan", async ({
	admin,
	request,
}) => {
	const [product] = await listProducts(request)
	expect(product).toBeDefined()
	if (product === undefined) return

	await admin.goto(`/products/${product.id}?tab=rahasia&range=999d&rating=9&sort=acak`)
	await expect(admin.getByRole("heading", { level: 1, name: product.name })).toBeVisible()
	await expect(admin.getByRole("tab", { name: /Ringkasan/ })).toHaveAttribute(
		"aria-selected",
		"true",
	)
	await expect(admin.getByRole("radio", { name: "30 hari" })).toBeChecked()
})
