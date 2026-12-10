import { expect, test } from "@playwright/test"

test("tema gelap tersimpan dan terpasang sebelum halaman tampil", async ({ page }) => {
	await page.goto("/")
	await expect(page.locator("html")).not.toHaveClass(/dark/)

	await page
		.getByRole("button", { name: /gelap|dark/i })
		.first()
		.click()
	await expect(page.locator("html")).toHaveClass(/dark/)

	await page.reload()
	await expect(page.locator("html")).toHaveClass(/dark/)
	const background = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
	expect(background).not.toBe("rgb(255, 255, 255)")
})
