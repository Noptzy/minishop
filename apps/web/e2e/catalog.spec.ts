import { expect, test } from "@playwright/test"

test("katalog: cari, saring kategori, urutkan, dan URL memulihkan tampilan", async ({ page }) => {
	await page.goto("/produk")
	await expect(page.getByRole("heading", { name: "Semua produk" })).toBeVisible()
	const cards = page.locator("article")
	await expect(cards.first()).toBeVisible()
	const allCount = await cards.count()
	expect(allCount).toBeGreaterThan(3)

	await page.getByRole("button", { name: "Fashion", exact: true }).click()
	await expect(page).toHaveURL(/category=fashion/)
	await expect.poll(async () => cards.count()).toBeLessThan(allCount)
	await expect(page.getByRole("button", { name: "Fashion", exact: true })).toHaveAttribute(
		"aria-pressed",
		"true",
	)

	await page.getByRole("button", { name: "Urutkan" }).click()
	await page.getByRole("option", { name: "Harga terendah" }).click()
	await expect(page).toHaveURL(/sort=price(%3A|:)asc/)
	await expect
		.poll(async () => {
			const prices = await cards.locator("p, span").filter({ hasText: /^Rp\s/ }).allInnerTexts()
			const numbers = prices.map((price) => Number(price.replace(/\D/g, "")))
			return JSON.stringify(numbers) === JSON.stringify([...numbers].sort((a, b) => a - b))
		})
		.toBe(true)

	await page.reload()
	await expect(page.getByRole("button", { name: "Fashion", exact: true })).toHaveAttribute(
		"aria-pressed",
		"true",
	)
	await expect(page).toHaveURL(/category=fashion/)

	const search = page.getByRole("searchbox", { name: "Cari produk" }).first()
	await search.fill("zzzzzz-tidak-ada")
	await search.press("Enter")
	await expect(page.getByText("Produk tidak ditemukan")).toBeVisible()
	await page.getByRole("button", { name: "Hapus filter" }).click()
	await expect(cards.first()).toBeVisible()
	await expect(page).not.toHaveURL(/category=fashion/)
})

test("the filter bar narrows the list by price, rating and stock", async ({ page }) => {
	await page.goto("/produk")
	const cards = page.locator("article")
	await expect(cards.first()).toBeVisible()

	await page.getByRole("button", { name: "Harga", exact: true }).click()
	await page.getByRole("button", { name: /^Di bawah/ }).click()
	await expect(page).toHaveURL(/maxPrice=100000/)
	await expect(page.getByRole("button", { name: /^Di bawah/ })).toBeVisible()
	await page.keyboard.press("Escape")

	await page.getByRole("button", { name: "Rating", exact: true }).click()
	await page.getByRole("radio", { name: "4 bintang ke atas" }).check()
	await expect(page).toHaveURL(/minRating=4/)
	await page.keyboard.press("Escape")

	await page.getByRole("button", { name: "Stok tersedia" }).click()
	await expect(page).toHaveURL(/inStock=true/)
	await expect(page.getByRole("button", { name: "Stok tersedia" })).toHaveAttribute(
		"aria-pressed",
		"true",
	)

	await page.getByRole("button", { name: "Hapus filter" }).click()
	await expect(page).not.toHaveURL(/maxPrice|minRating|inStock/)
})
