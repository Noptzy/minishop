import { expect, test } from "@playwright/test"
import { ADMIN } from "./admin-session"

test("admin masuk dengan benar, melihat dasbor, lalu keluar", async ({ page }) => {
	await page.goto("/dashboard")
	await expect(page).toHaveURL(/\/auth\/login\?redirect=/)

	await page.getByLabel("Email").fill(ADMIN.email)
	await page.getByLabel("Password", { exact: true }).fill("password-yang-salah-1")
	await page.getByRole("button", { name: "Masuk" }).click()
	await expect(page.getByText("Email atau password salah")).toBeVisible()
	await expect(page).toHaveURL(/\/auth\/login/)

	await page.getByLabel("Password", { exact: true }).fill(ADMIN.password)
	await page.getByRole("button", { name: "Masuk" }).click()

	await expect(page).toHaveURL(/\/dashboard/)
	await expect(page.getByRole("heading", { name: /Begini kabar tokomu/, level: 1 })).toBeVisible()
	await expect(page.getByRole("heading", { name: "Pendapatan harian" })).toBeVisible()
	await expect(page.getByRole("heading", { name: "Produk terlaris" })).toBeVisible()

	await page.getByRole("button", { name: "Menu akun" }).click()
	await page.getByRole("button", { name: "Keluar" }).click()
	await expect(page).toHaveURL(/\/auth\/login/)

	await page.goto("/orders")
	await expect(page).toHaveURL(/\/auth\/login/)
})
