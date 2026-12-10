import { expect, test } from "./admin-fixture"
import { readAdminToken } from "./admin-session"
import { apiPath } from "./api"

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

type TInsights = {
	heatmap: { weekday: number; slot: number; orders: number }[]
	funnel: { stage: string; count: number }[]
	ratings: {
		total: number
		average: number | null
		distribution: { stars: number; count: number }[]
	}
}

test("grafik peta panas, corong produk, dan sebaran bintang cocok dengan data API", async ({
	admin,
	request,
}) => {
	const response = await request.get(apiPath("/api/v1/admin/dashboard?range=30d"), {
		headers: { Authorization: `Bearer ${readAdminToken()}` },
	})
	expect(response.status()).toBe(200)
	const { data }: { data: TInsights } = await response.json()

	await admin.goto("/dashboard")
	await expect(admin.getByRole("heading", { name: "Jam ramai pesanan" })).toBeVisible()

	const heatmap = admin.getByRole("figure", { name: "Peta panas pesanan menurut hari dan jam" })
	await heatmap.scrollIntoViewIfNeeded()
	await expect(heatmap.getByRole("img")).toHaveCount(42)
	const busiest = Math.max(...data.heatmap.map((cell) => cell.orders))
	expect(busiest).toBeGreaterThan(0)
	await expect(
		heatmap.getByRole("img", { name: new RegExp(`: ${busiest} pesanan$`) }).first(),
	).toBeVisible()
	const peak = admin.getByText("Paling ramai:")
	await expect(peak).toBeVisible()
	await expect(peak).toContainText(`(${busiest} pesanan)`)

	const calendar = admin.getByRole("figure", { name: "Peta panas pesanan per hari dalam kalender" })
	await calendar.scrollIntoViewIfNeeded()
	await expect(calendar.getByRole("img")).toHaveCount(30)

	const funnel = admin.getByRole("list", { name: "Corong produk dari aktif sampai diulas" })
	await expect(funnel.getByRole("listitem")).toHaveCount(4)
	for (const stage of data.funnel) {
		expect(stage.count).toBeGreaterThanOrEqual(0)
	}
	await expect(funnel.getByRole("listitem").first()).toContainText(String(data.funnel[0]?.count))
	await expect(funnel.getByRole("listitem").nth(1)).toContainText("dari tahap sebelumnya")

	const ratings = admin.getByRole("list", { name: "Jumlah ulasan untuk tiap bintang" })
	await ratings.scrollIntoViewIfNeeded()
	await expect(ratings.getByRole("img")).toHaveCount(5)
	for (const item of data.ratings.distribution) {
		await expect(
			ratings.getByRole("img", { name: `${item.stars} bintang: ${item.count} ulasan` }),
		).toBeVisible()
	}
	const flow = admin.getByRole("img", { name: "Aliran pendapatan dari kategori ke produk" })
	await flow.scrollIntoViewIfNeeded()
	await expect(flow).toBeVisible()
	expect(await flow.locator("path").count()).toBeGreaterThanOrEqual(2)
	await expect(flow.locator("title").first()).toBeAttached()

	const rings = admin.getByRole("img", { name: "Perbandingan stok aman, menipis, dan habis" })
	await rings.scrollIntoViewIfNeeded()
	expect(await rings.locator("circle").count()).toBeGreaterThanOrEqual(3)
	await expect(rings).toContainText("%")
	expect(data.ratings.total).toBeGreaterThan(0)
	await expect(admin.getByText(/ulasan dari seluruh produk/)).toBeVisible()
})
