// Saves the share image of each skill pack and inspiration source
// (`pnpm sync:share`, or with slugs for some of them).
//
// That is the Open Graph image a site publishes for links to it, so the site
// chose it to stand for itself. A site without one is shown by the top of its
// home page. The files go to public/share/, their source and date to
// src/features/catalog/data/share-images.json. When a site fails, its old file
// and record stay, and the run ends with an error that names it. Look at every
// new picture before committing.
//
// Needs Google Chrome (or CHROME_PATH).
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

import { inspirationInputs } from "../../src/features/catalog/data/inspiration";
import { skillInputs } from "../../src/features/catalog/data/skills";
import { shareImagesSchema } from "../../src/features/catalog/schemas";
import type {
	ShareImage,
	ShareImages,
} from "../../src/features/catalog/schemas";
import { launch } from "./browser";
import type { Browser } from "./browser";
import { toWebp } from "./image";

const ROOT = path.join(import.meta.dirname, "../..");
const MANIFEST = path.join(ROOT, "src/features/catalog/data/share-images.json");
const OUTPUT = path.join(ROOT, "public/share");
// One for the search results, two for the <img> srcset.
const WIDTHS = [160, 640, 1200] as const;
// The size Open Graph images are made in.
const SIZE = { width: 1200, height: 630 };

async function save(
	browser: Browser,
	{ homepageUrl, slug }: { homepageUrl: string; slug: string }
): Promise<ShareImage> {
	const page = await browser.open();
	let base64 = "";
	let imageUrl: string | null = null;
	try {
		await page.send("Page.enable");
		await page.send("Emulation.setDeviceMetricsOverride", {
			...SIZE,
			deviceScaleFactor: 1,
			mobile: false,
		});
		const { errorText } = await page.send("Page.navigate", {
			url: homepageUrl,
		});
		if (errorText) {
			throw new Error(errorText);
		}
		await sleep(6000);
		imageUrl = await page.evaluate(
			`(() => {
				const content = document.querySelector('meta[property="og:image"]')?.content;
				return content ? new URL(content, location.href).href : null;
			})()`
		);
		if (imageUrl) {
			const response = await fetch(imageUrl);
			const type = response.headers.get("content-type") ?? "";
			if (!response.ok || !type.startsWith("image/")) {
				throw new Error(`${imageUrl} answered ${response.status} ${type}`);
			}
			base64 = Buffer.from(await response.arrayBuffer()).toString("base64");
		} else {
			const { data } = await page.send("Page.captureScreenshot", {
				format: "png",
			});
			base64 = data;
		}
	} finally {
		await page.close();
	}
	const files = await toWebp(browser, base64, WIDTHS, SIZE.width / SIZE.height);
	await Promise.all(
		files.map((file, index) =>
			writeFile(path.join(OUTPUT, `${slug}-${WIDTHS[index]}.webp`), file)
		)
	);
	return {
		sourceUrl: homepageUrl,
		published: imageUrl !== null,
		savedOn: new Date().toISOString().slice(0, 10),
	};
}

async function main(): Promise<void> {
	const slugs = process.argv.slice(2);
	const all = [...skillInputs, ...inspirationInputs];
	const wanted = all.filter(
		({ slug }) => slugs.length === 0 || slugs.includes(slug)
	);
	if (wanted.length === 0) {
		throw new Error(`No skill pack or source is called ${slugs.join(", ")}`);
	}
	const previous = shareImagesSchema.parse(
		JSON.parse(await readFile(MANIFEST, "utf-8"))
	);
	await mkdir(OUTPUT, { recursive: true });
	const browser = await launch();
	const results = await Promise.allSettled(
		wanted.map((entry) => save(browser, entry))
	);
	await browser.close();

	const saved = new Map<string, ShareImage>();
	const failures: string[] = [];
	for (const [index, result] of results.entries()) {
		const slug = wanted[index]?.slug ?? "";
		if (result.status === "fulfilled") {
			saved.set(slug, result.value);
		} else {
			failures.push(`${slug}: ${String(result.reason)}`);
		}
	}
	const images: ShareImages = {};
	for (const { slug } of all) {
		const image = saved.get(slug) ?? previous[slug];
		if (image) {
			images[slug] = image;
		}
	}
	await writeFile(
		MANIFEST,
		`${JSON.stringify(shareImagesSchema.parse(images), null, "\t")}\n`
	);
	console.log(`Saved ${saved.size} of ${wanted.length}.`);
	if (failures.length > 0) {
		console.error(`Kept the old picture:\n${failures.join("\n")}`);
		process.exitCode = 1;
	}
}

await main();
// Chrome can leave a pipe open.
process.exit();
