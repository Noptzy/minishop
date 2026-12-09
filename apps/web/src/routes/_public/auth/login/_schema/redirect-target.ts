const DEFAULT_TARGET = "/dashboard"
const AUTH_PREFIX = "/auth"

export function safeRedirectTarget(target: string | undefined): string {
	if (target === undefined) return DEFAULT_TARGET
	if (!target.startsWith("/") || target.startsWith("//")) return DEFAULT_TARGET
	if (target.startsWith(AUTH_PREFIX)) return DEFAULT_TARGET
	return target
}
