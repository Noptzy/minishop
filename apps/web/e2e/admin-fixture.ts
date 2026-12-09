import { test as base, type Page } from "@playwright/test"
import { openAdminContext } from "./admin-session"

type TAdminFixtures = { admin: Page }

export const test = base.extend<TAdminFixtures>({
	admin: async ({ browser }, use) => {
		const context = await openAdminContext(browser)
		await use(await context.newPage())
		await context.close()
	},
})

export { expect } from "@playwright/test"
