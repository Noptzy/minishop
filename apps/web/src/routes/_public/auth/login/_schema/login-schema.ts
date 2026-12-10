import { m } from "@web/libs/paraglide"
import { z } from "zod"

export const loginSchema = z.object({
	email: z.string().trim().min(1, m.field_required()).pipe(z.email(m.field_email())),
	password: z.string().min(1, m.field_required()),
})

export type TLoginValues = z.infer<typeof loginSchema>

export const EMPTY_LOGIN: TLoginValues = { email: "", password: "" }
