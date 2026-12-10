import { createStore } from "@tanstack/react-store"

const TOKEN_STORAGE_KEY = "minishop:admin-token"

type TTokenState = { token: string | null }

function readStoredToken(): string | null {
	try {
		return window.sessionStorage.getItem(TOKEN_STORAGE_KEY)
	} catch {
		return null
	}
}

function writeStoredToken(token: string | null): void {
	try {
		if (token === null) window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
		else window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token)
	} catch {
		return
	}
}

export const tokenStore = createStore<TTokenState>({ token: readStoredToken() })

export function readToken(): string | null {
	return tokenStore.state.token
}

export function saveToken(token: string): void {
	writeStoredToken(token)
	tokenStore.setState(() => ({ token }))
}

export function clearToken(): void {
	writeStoredToken(null)
	tokenStore.setState(() => ({ token: null }))
}
