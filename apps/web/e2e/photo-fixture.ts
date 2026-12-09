import { deflateSync } from "node:zlib"

type TPhotoFile = { name: string; mimeType: string; buffer: Buffer }
type TRgb = [number, number, number]

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const CRC_TABLE = Array.from({ length: 256 }, (_, index) => {
	let value = index
	for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
	return value >>> 0
})

function crc32(bytes: Buffer): number {
	let crc = 0xffffffff
	for (const byte of bytes) crc = (CRC_TABLE[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8)
	return (crc ^ 0xffffffff) >>> 0
}

function chunk(type: string, data: Buffer): Buffer {
	const body = Buffer.concat([Buffer.from(type, "ascii"), data])
	const length = Buffer.alloc(4)
	length.writeUInt32BE(data.length)
	const checksum = Buffer.alloc(4)
	checksum.writeUInt32BE(crc32(body))
	return Buffer.concat([length, body, checksum])
}

export function pngPhoto(name: string, width: number, height: number, color: TRgb): TPhotoFile {
	const header = Buffer.alloc(13)
	header.writeUInt32BE(width, 0)
	header.writeUInt32BE(height, 4)
	header.set([8, 2, 0, 0, 0], 8)

	const row = Buffer.alloc(1 + width * 3)
	for (let column = 0; column < width; column += 1) row.set(color, 1 + column * 3)
	const pixels = Buffer.concat(Array.from({ length: height }, () => row))

	return {
		name,
		mimeType: "image/png",
		buffer: Buffer.concat([
			PNG_SIGNATURE,
			chunk("IHDR", header),
			chunk("IDAT", deflateSync(pixels)),
			chunk("IEND", Buffer.alloc(0)),
		]),
	}
}

export function brokenPhoto(name: string): TPhotoFile {
	return { name, mimeType: "image/png", buffer: Buffer.from("ini bukan gambar sungguhan") }
}
