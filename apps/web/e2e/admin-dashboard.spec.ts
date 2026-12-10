import { expect, test } from "./admin-fixture"

test("dasbor admin menampilkan statistik, grafik yang bisa disorot, dan rentang waktu di URL", async ({
	admin,
}) => {
	await admin.goto("/dashboard")
	await expect(admin.getByRole("heading", { name: "Ringkasan", level: 1 })).toBeVisible()

	for (const label of ["Pendapatan", "Pesanan", "Rata-rata per pesanan", "Barang terjual"]) {
		await expect(admin.getByText(label, { exact: true }).first()).toBeVisible()
	}
	await expect(admin.getByText("dibanding 30 hari sebelumnya").first()).toBeVisible()
	await expect(admin.getByText("dalam 30 hari terakhir")).toBeVisible()

	const chart = admin.getByRole("img", { name: "Grafik pendapatan per hari" })
	await expect(chart).toBeVisible()
	const box = await chart.boundingBox()
	expect(box).not.toBeNull()
	if (box === null) return
	await admin.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2)
	await expect(admin.getByText(/\d+ pesanan$/).first()).toBeVisible()

	await admin.getByRole("radio", { name: "7 hari" }).click()
	await expect(admin).toHaveURL(/range=7d/)
	await expect(admin.getByText("dibanding 7 hari sebelumnya").first()).toBeVisible()
	await expect(admin.getByText("dalam 7 hari terakhir")).toBeVisible()

	await admin.reload()
	await expect(admin.getByText("dalam 7 hari terakhir")).toBeVisible()

	await admin.getByRole("heading", { name: "Pesanan terbaru" }).scrollIntoViewIfNeeded()
	await admin.getByRole("link", { name: /Rp/ }).first().click()
	await expect(admin).toHaveURL(/\/orders\/[0-9a-z]+/)
	await expect(admin.getByRole("heading", { name: "Barang yang dipesan" })).toBeVisible()
})
