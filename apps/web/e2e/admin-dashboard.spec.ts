import { expect, test } from "./admin-fixture"
import { readAdminToken } from "./admin-session"
import { apiPath } from "./api"

test("dasbor admin menampilkan statistik, grafik yang bisa disorot, dan rentang waktu di URL", async ({
	admin,
}) => {
	await admin.goto("/dashboard")
	await expect(admin.getByRole("heading", { name: /Begini kabar tokomu/, level: 1 })).toBeVisible()

	for (const label of ["Pendapatan", "Pesanan", "Rata-rata per pesanan", "Barang terjual"]) {
		await expect(admin.getByText(label, { exact: true }).first()).toBeVisible()
	}
	await expect(admin.getByText("vs 30 hari sebelumnya").first()).toBeVisible()
	await expect(admin.getByText("30 hari terakhir", { exact: true })).toBeVisible()
	await expect(admin.getByText(/pada 30 hari sebelumnya$/)).toBeVisible()

	const chart = admin.getByRole("img", { name: "Grafik pendapatan per hari" })
	await expect(chart).toBeVisible()
	const box = await chart.boundingBox()
	expect(box).not.toBeNull()
	if (box === null) return
	await expect(admin.getByRole("heading", { name: "Pendapatan harian" })).toBeVisible()
	await admin.mouse.move(box.x + box.width * 0.6, box.y + box.height / 2)
	await expect(
		admin.getByText("pada hari yang sama periode sebelumnya", { exact: false }),
	).toBeVisible()
	await expect(admin.getByRole("heading", { name: "Pendapatan harian" })).toBeHidden()
	await admin.mouse.move(0, 0)
	await expect(admin.getByRole("heading", { name: "Pendapatan harian" })).toBeVisible()

	await admin.getByRole("radio", { name: "7 hari" }).click()
	await expect(admin).toHaveURL(/range=7d/)
	await expect(admin.getByText("vs 7 hari sebelumnya").first()).toBeVisible()
	await expect(admin.getByText("7 hari terakhir", { exact: true })).toBeVisible()

	await admin.reload()
	await expect(admin.getByText("7 hari terakhir", { exact: true })).toBeVisible()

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

test("peta panas, perjalanan produk, dan ulasan cocok dengan data API", async ({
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
	await heatmap
		.getByRole("img", { name: new RegExp(`: ${busiest} pesanan$`) })
		.first()
		.hover()
	await expect(admin.getByRole("tooltip")).toContainText(`${busiest} pesanan`)
	await expect(
		admin.getByText(`${busiest} pesanan masuk di jam ini. Waktu Jakarta (WIB).`),
	).toBeVisible()

	const calendar = admin.getByRole("figure", { name: "Peta panas pesanan per hari dalam kalender" })
	await calendar.scrollIntoViewIfNeeded()
	await expect(calendar.getByRole("img")).toHaveCount(30)
	await expect(admin.getByText(/^Paling ramai .+ dengan \d+ pesanan\.$/)).toBeVisible()

	const funnel = admin.getByRole("list", { name: "Corong produk dari aktif sampai diulas" })
	await expect(funnel.getByRole("listitem")).toHaveCount(7)
	for (const stage of data.funnel) {
		expect(stage.count).toBeGreaterThanOrEqual(0)
	}
	await expect(funnel.getByRole("listitem").first()).toContainText(String(data.funnel[0]?.count))
	await expect(funnel.getByRole("listitem").nth(1)).toContainText("lanjut")

	const ratings = admin.getByRole("list", { name: "Jumlah ulasan untuk tiap bintang" })
	await ratings.scrollIntoViewIfNeeded()
	await expect(ratings.getByRole("listitem")).toHaveCount(5)
	for (const item of [...data.ratings.distribution].sort((a, b) => b.stars - a.stars)) {
		await expect(ratings.getByRole("listitem").nth(5 - item.stars)).toContainText(
			`${item.count} · `,
		)
	}
	await ratings.getByRole("listitem").first().locator("span.rounded-full").first().hover()
	await expect(admin.getByRole("tooltip")).toContainText("ulasan")
	const flow = admin.getByRole("img", { name: "Aliran pendapatan dari kategori ke produk" })
	await flow.scrollIntoViewIfNeeded()
	await expect(flow).toBeVisible()
	expect(await flow.locator("path").count()).toBeGreaterThanOrEqual(2)
	await expect(flow.locator("title")).toHaveCount(0)
	await flow.locator("path").first().hover({ force: true })
	await expect(admin.getByRole("tooltip")).toContainText("Rp")

	const rings = admin.getByRole("img", { name: "Perbandingan stok aman, menipis, dan habis" })
	await rings.scrollIntoViewIfNeeded()
	expect(await rings.locator("circle").count()).toBeGreaterThanOrEqual(3)
	await expect(rings).not.toContainText("Stok aman")
	await rings.hover({ position: { x: 72, y: 6 } })
	await expect(admin.getByRole("tooltip")).toContainText("produk aktif")
	expect(data.ratings.total).toBeGreaterThan(0)
	await expect(admin.getByText(`dari ${data.ratings.total} ulasan`)).toBeVisible()
	await expect(admin.getByText(/^\d+% pembeli memberi bintang 4 atau 5\.$/)).toBeVisible()
})

test("pencarian di menu samping membuka panduan dan memandu langkah demi langkah", async ({
	admin,
}) => {
	await admin.goto("/dashboard")
	await expect(admin.getByRole("heading", { name: /Begini kabar tokomu/, level: 1 })).toBeVisible()

	await admin.keyboard.press("Control+k")
	const search = admin.getByRole("searchbox", { name: "Cari di dasbor" })
	await expect(search).toBeVisible()
	await search.fill("tambah produk")
	await expect(admin.getByRole("menuitem", { name: /Cara menambah produk/ })).toBeVisible()
	await admin.keyboard.press("Enter")

	await expect(admin).toHaveURL(/\/products/)
	const popover = admin.locator(".driver-popover")
	await expect(popover).toContainText("Tombol Tambah produk")
	await expect(popover).toContainText("Langkah 1 dari 3")
	await popover.getByRole("button", { name: "Lanjut" }).click()
	await expect(popover).toContainText("Cari dan saring")
	await admin.keyboard.press("Escape")
	await expect(popover).toBeHidden()

	await admin.getByRole("button", { name: "Cari halaman atau panduan" }).click()
	await admin.getByRole("searchbox", { name: "Cari di dasbor" }).fill("pesanan")
	await admin.getByRole("menuitem", { name: /^Pesanan/ }).click()
	await expect(admin).toHaveURL(/\/orders/)
})

test("menu samping menghitung produk, perlu perhatian membuka atur stok, dan produk terlaris punya dua urutan", async ({
	admin,
}) => {
	await admin.goto("/dashboard")
	await expect(admin.getByRole("heading", { name: /Begini kabar tokomu/, level: 1 })).toBeVisible()

	await expect(admin.getByRole("link", { name: /^Produk, \d+ produk aktif$/ })).toBeVisible()

	const top = admin.getByRole("tablist", { name: "Urutkan produk terlaris" })
	await top.scrollIntoViewIfNeeded()
	await expect(admin.getByRole("tab", { name: "Pendapatan" })).toHaveAttribute(
		"aria-selected",
		"true",
	)
	await admin.getByRole("tab", { name: "Barang terjual" }).click()
	await expect(admin.getByRole("tabpanel")).toContainText("barang")

	const adjust = admin.getByRole("button", { name: /^Atur stok / }).first()
	if ((await adjust.count()) === 0) {
		await expect(
			admin.getByText("Semua aman. Tidak ada produk yang habis atau hampir habis."),
		).toBeVisible()
		return
	}
	const label = (await adjust.getAttribute("aria-label")) ?? ""
	await adjust.click()
	await expect(admin).toHaveURL(/\/products/)
	await expect(admin.getByRole("dialog")).toContainText(label.replace("Atur stok ", ""))
	await admin.keyboard.press("Escape")
	await expect(admin.getByRole("dialog")).toBeHidden()
})
