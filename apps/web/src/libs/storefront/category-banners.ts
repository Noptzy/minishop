export const CATEGORY_BANNERS: Readonly<Record<string, readonly string[]>> = {
	elektronik: ["/store/banners/elektronik-1.webp", "/store/banners/elektronik-2.webp"],
	fashion: ["/store/banners/fashion-1.webp", "/store/banners/fashion-2.webp"],
	olahraga: ["/store/banners/olahraga-1.webp", "/store/banners/olahraga-2.webp"],
	"rumah-tangga": ["/store/banners/rumah-tangga-1.webp", "/store/banners/rumah-tangga-2.webp"],
}

export function bannerFor(slug: string, index = 0): string | undefined {
	return CATEGORY_BANNERS[slug]?.[index]
}
