import { z } from "zod"

export const detailSearchSchema = z.object({
	rating: z.number().int().min(1).max(5).optional().catch(undefined),
	reviewPage: z.number().int().min(1).default(1).catch(1),
})

export type TDetailSearch = z.infer<typeof detailSearchSchema>
