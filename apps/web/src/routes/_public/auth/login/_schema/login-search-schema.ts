import { z } from "zod"

export const LOGIN_REASON = { expired: "expired" } as const

export const loginSearchSchema = z.object({
	reason: z.literal(LOGIN_REASON.expired).optional().catch(undefined),
	redirect: z.string().max(2048).optional().catch(undefined),
})

export type TLoginSearch = z.infer<typeof loginSearchSchema>
