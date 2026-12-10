import "@fontsource-variable/inter"
import "@web/styles/globals.css"
import "@web/styles/fonts.css"
import "@web/styles/brand.css"
import "@web/styles/store.css"
import "@web/styles/dashboard.css"
import "driver.js/dist/driver.css"
import "@web/styles/tour.css"
import { QueryClientProvider } from "@tanstack/react-query"
import { RouterProvider } from "@tanstack/react-router"
import { Toaster } from "@web/components/ui"
import { queryClient } from "@web/libs/tanstack-query"
import { router } from "@web/router"
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

const container = document.getElementById("root")

if (container === null) throw new Error("Root container is missing")

createRoot(container).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<RouterProvider router={router} />
			<Toaster position="top-end" />
		</QueryClientProvider>
	</StrictMode>,
)
