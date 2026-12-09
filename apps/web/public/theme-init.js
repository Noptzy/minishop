try {
	var stored = window.localStorage.getItem("boardui:theme")
	var isDark = stored ? stored === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches
	document.documentElement.classList.toggle("dark", isDark)
} catch (error) {
	document.documentElement.classList.remove("dark")
}
