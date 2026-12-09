import { fileURLToPath } from "node:url"
import { paraglideVitePlugin } from "@inlang/paraglide-js"
import tailwindcss from "@tailwindcss/vite"
import { tanstackRouter } from "@tanstack/router-plugin/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const WEB_PORT = 3000
const API_ORIGIN = process.env.API_PROXY_TARGET ?? "http://localhost:8000"

export default defineConfig({
	plugins: [
		tanstackRouter({
			target: "react",
			autoCodeSplitting: true,
			routesDirectory: "./src/routes",
			generatedRouteTree: "./src/route-tree.gen.ts",
			routeFileIgnorePattern:
				"^(_apis|_hooks|_schema|_stores|_constants|_components|_data|__tests__)",
			quoteStyle: "double",
			semicolons: false,
		}),
		react(),
		tailwindcss(),
		paraglideVitePlugin({
			project: "./project.inlang",
			outdir: "./src/libs/paraglide/generated",
			emitTsDeclarations: true,
			strategy: ["baseLocale"],
		}),
	],
	resolve: {
		alias: { "@web": fileURLToPath(new URL("./src", import.meta.url)) },
	},
	server: {
		port: WEB_PORT,
		proxy: { "/api": API_ORIGIN },
	},
	preview: { port: WEB_PORT },
})
