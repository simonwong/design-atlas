import type { Browser } from "./browser";

// Chrome itself scales and encodes, so the scripts need no image library. What
// does not fit the ratio is cut off evenly on both sides.
export async function toWebp(
	browser: Browser,
	base64: string,
	widths: readonly number[],
	ratio: number
): Promise<Buffer[]> {
	const page = await browser.open();
	try {
		const encoded: string[] = await page.evaluate(`(async () => {
			const bytes = Uint8Array.from(atob("${base64}"), (char) => char.charCodeAt(0));
			const image = await createImageBitmap(new Blob([bytes]));
			const cut = Math.min(image.width, image.height * ${ratio});
			const source = { width: cut, height: cut / ${ratio} };
			return Promise.all(${JSON.stringify(widths)}.map(async (width) => {
				const canvas = new OffscreenCanvas(width, Math.round(width / ${ratio}));
				const context = canvas.getContext("2d");
				context.imageSmoothingQuality = "high";
				context.drawImage(image, (image.width - source.width) / 2, (image.height - source.height) / 2, source.width, source.height, 0, 0, canvas.width, canvas.height);
				const blob = await canvas.convertToBlob({ type: "image/webp", quality: 0.8 });
				let binary = "";
				for (const byte of new Uint8Array(await blob.arrayBuffer())) binary += String.fromCharCode(byte);
				return btoa(binary);
			}));
		})()`);
		return encoded.map((data) => Buffer.from(data, "base64"));
	} finally {
		await page.close();
	}
}
