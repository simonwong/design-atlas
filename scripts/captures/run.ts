// Takes the pictures of the component libraries (`pnpm sync:captures`).
//
//   pnpm sync:captures               every capture in plan.ts
//   pnpm sync:captures heroui beui   some libraries, by slug
//
// Each capture opens a public page of the library in a clean Chrome, finds its
// anchor text and saves the region around it to public/captures/. The source
// URL, date and size go to src/features/catalog/data/captures.json. When a page
// fails, or its anchor is gone, the old file and its record stay, and the run
// ends with an error that names it. Look at every new picture before committing.
//
// Needs Google Chrome (or CHROME_PATH). Clips also need ffmpeg.
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { promisify } from "node:util";

import { capturesSchema } from "../../src/features/catalog/schemas";
import type { Capture } from "../../src/features/catalog/schemas";
import { launch } from "./browser";
import type { Browser, Page } from "./browser";
import { plan } from "./plan";
import type { PlannedCapture } from "./plan";

const run = promisify(execFile);
const ROOT = path.join(import.meta.dirname, "../..");
const MANIFEST = path.join(ROOT, "src/features/catalog/data/captures.json");
const OUTPUT = path.join(ROOT, "public/captures");
// File widths, 4:3: one for the search results, two for the <img> srcset.
const WIDTHS = [160, 720, 1440] as const;
const CLIP_WIDTH = 960;
const PARALLEL = 5;

// Closes promotions and cookie notices with the buttons they offer, always the
// refusing one.
const CLOSE_POPUPS = `(() => {
	for (const button of document.querySelectorAll("button, [role=button]")) {
		const box = button.getBoundingClientRect();
		const label = (button.getAttribute("aria-label") || button.innerText || "").trim();
		if (!box.width || !/^(deny|reject|reject all|decline|only necessary|close.*|dismiss.*|no thanks|maybe later|not now|x|×)$/i.test(label)) continue;
		for (let node = button; node && node !== document.body; node = node.parentElement) {
			if (node.getAttribute("role") === "dialog" || getComputedStyle(node).position === "fixed") {
				button.click();
				break;
			}
		}
	}
})()`;

// Page position of the element whose own text starts with the anchor. A
// sidebar often repeats it, so the one nearest the planned position counts.
function locate({ text, x, y }: PlannedCapture["anchor"]): string {
	return `(() => {
		let best;
		for (const node of document.querySelectorAll("body *")) {
			const own = [...node.childNodes].filter((child) => child.nodeType === 3).map((child) => child.data).join("").trim();
			const box = node.getBoundingClientRect();
			if (!own.startsWith(${JSON.stringify(text)}) || !box.width) continue;
			const found = { x: Math.round(box.left + scrollX), y: Math.round(box.top + scrollY) };
			const distance = Math.hypot(found.x - ${x}, found.y - ${y});
			if (!best || distance < best.distance) best = { ...found, distance };
		}
		return best;
	})()`;
}

// In steps, for pages that play their sections as they are scrolled.
function scrollTo(top: number): string {
	return `(async () => {
		for (let y = scrollY; y < ${top}; y += 60) {
			scrollTo({ top: Math.min(y, ${top}), behavior: "instant" });
			await new Promise(requestAnimationFrame);
		}
	})()`;
}

interface Region {
	x: number;
	y: number;
	width: number;
	height: number;
}

async function openPage(browser: Browser, item: PlannedCapture): Promise<Page> {
	const page = await browser.open();
	const { height, width } = item.viewport;
	await page.send("Page.enable");
	await page.send("Emulation.setDeviceMetricsOverride", {
		width,
		height,
		deviceScaleFactor: 2,
		mobile: false,
	});
	await page.send("Emulation.setFocusEmulationEnabled", { enabled: true });
	const userAgent = await page.evaluate("navigator.userAgent");
	await page.send("Emulation.setUserAgentOverride", {
		userAgent: userAgent.replace("Headless", ""),
		acceptLanguage: "en-US",
	});
	await page.send("Emulation.setLocaleOverride", { locale: "en-US" });
	await page.send("Emulation.setTimezoneOverride", {
		timezoneId: "America/New_York",
	});
	await page.send("Emulation.setEmulatedMedia", {
		features: [
			{ name: "prefers-color-scheme", value: item.colorScheme ?? "light" },
		],
	});
	if (item.localStorage) {
		await page.send("Page.addScriptToEvaluateOnNewDocument", {
			source: `for (const [key, value] of Object.entries(${JSON.stringify(item.localStorage)})) try { localStorage.setItem(key, value) } catch {}`,
		});
	}
	// oxlint-disable-next-line promise/avoid-new -- turns events into a promise
	const loaded = new Promise<void>((resolve) => {
		page.on((method) => {
			if (method === "Page.loadEventFired") {
				resolve();
			}
		});
	});
	const { errorText } = await page.send("Page.navigate", { url: item.url });
	if (errorText) {
		throw new Error(errorText);
	}
	await Promise.race([loaded, sleep(15_000)]);
	await sleep(item.wait ?? 3000);
	await page.evaluate(CLOSE_POPUPS);
	if (item.scroll) {
		await page.evaluate(scrollTo(item.scroll));
		await sleep(3000);
	}
	if (item.prepare) {
		await page.evaluate(item.prepare);
		await sleep(1500);
	}
	await page.evaluate(CLOSE_POPUPS);
	await sleep(500);
	return page;
}

// Text inside the region that an anchor could name, with its page position.
function suggestAnchors({ height, width, x, y }: Region): string {
	return `[...document.querySelectorAll("body *")].flatMap((node) => {
		const text = [...node.childNodes].filter((child) => child.nodeType === 3).map((child) => child.data).join("").trim();
		const box = node.getBoundingClientRect();
		return text.length > 3 && box.width && box.left >= ${x} && box.top >= ${y} && box.right <= ${x + width} && box.bottom <= ${y + height}
			? [text.slice(0, 40) + " @ " + Math.round(box.left + scrollX) + "," + Math.round(box.top + scrollY)] : [];
	}).slice(0, 14)`;
}

// The planned region, moved by as much as its anchor has moved since. With
// CAPTURE_DEBUG the region is taken as written.
async function findRegion(page: Page, item: PlannedCapture): Promise<Region> {
	const { anchor } = item;
	const { width } = item.region;
	const height = (width * 3) / 4;
	const scrolled = await page.evaluate("scrollY");
	if (process.env.CAPTURE_DEBUG) {
		const region = {
			x: item.region.x,
			y: item.region.y - scrolled,
			width,
			height,
		};
		const found = await page.evaluate(locate(anchor));
		const texts = await page.evaluate(suggestAnchors(region));
		console.log(`${item.slug}/${item.name} at`, found, texts);
		return region;
	}
	const found = await page.evaluate(locate(anchor));
	if (!found) {
		throw new Error(`"${anchor.text}" is no longer on the page`);
	}
	const x = item.region.x + found.x - anchor.x;
	const y = item.region.y + found.y - anchor.y - scrolled;
	if (y < 0 || y + height > item.viewport.height + 1) {
		throw new Error(`the region moved out of view (y ${Math.round(y)})`);
	}
	return { x, y, width, height };
}

// Chrome itself scales and encodes, so the script needs no image library.
async function toWebp(page: Page, png: string): Promise<Buffer[]> {
	const encoded: string[] = await page.evaluate(`(async () => {
		const image = await createImageBitmap(await (await fetch("data:image/png;base64,${png}")).blob());
		return Promise.all(${JSON.stringify(WIDTHS)}.map(async (width) => {
			const canvas = new OffscreenCanvas(width, width * 3 / 4);
			const context = canvas.getContext("2d");
			context.imageSmoothingQuality = "high";
			context.drawImage(image, 0, 0, canvas.width, canvas.height);
			const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: "image/webp", quality: 0.8 })).arrayBuffer());
			let binary = "";
			for (const byte of bytes) binary += String.fromCharCode(byte);
			return btoa(binary);
		}));
	})()`);
	return encoded.map((data) => Buffer.from(data, "base64"));
}

// Records what the page itself plays while a real pointer visits the planned
// spots.
async function record(
	page: Page,
	item: PlannedCapture,
	region: Region,
	target: string
): Promise<void> {
	const { motion } = item;
	if (!motion) {
		return;
	}
	const frames: { at: number; data: string }[] = [];
	page.on((method, params) => {
		if (method !== "Page.screencastFrame") {
			return;
		}
		const { data, metadata, sessionId } = params as {
			data: string;
			metadata: { timestamp: number };
			sessionId: number;
		};
		frames.push({ at: metadata.timestamp, data });
		void page.send("Page.screencastFrameAck", { sessionId });
	});
	await page.send("Page.startScreencast", {
		format: "jpeg",
		quality: 88,
		maxWidth: item.viewport.width,
		maxHeight: item.viewport.height,
	});
	const stops = motion.pointer ?? [];
	for (const [left, top] of stops) {
		const point = {
			x: region.x + left * region.width,
			y: region.y + top * region.height,
			button: "left",
			clickCount: 1,
		};
		// One after the other: this is the choreography.
		// oxlint-disable-next-line eslint/no-await-in-loop -- see above
		await page.send("Input.dispatchMouseEvent", {
			...point,
			type: "mouseMoved",
			button: "none",
		});
		if (motion.click) {
			// oxlint-disable-next-line eslint/no-await-in-loop -- see above
			await page.send("Input.dispatchMouseEvent", {
				...point,
				type: "mousePressed",
			});
			// oxlint-disable-next-line eslint/no-await-in-loop -- see above
			await page.send("Input.dispatchMouseEvent", {
				...point,
				type: "mouseReleased",
			});
		}
		// oxlint-disable-next-line eslint/no-await-in-loop -- see above
		await sleep(motion.ms / stops.length);
	}
	if (stops.length === 0) {
		await sleep(motion.ms);
	}
	await page.send("Page.stopScreencast");
	if (frames.length < 12) {
		throw new Error(`only ${frames.length} frames moved`);
	}
	// Frames can arrive out of order.
	frames.sort((a, b) => a.at - b.at);
	const folder = await mkdtemp(path.join(tmpdir(), "atlas-frames-"));
	try {
		const list = await Promise.all(
			frames.map(async ({ at, data }, index) => {
				const file = `${String(index).padStart(4, "0")}.jpg`;
				await writeFile(path.join(folder, file), Buffer.from(data, "base64"));
				const next = frames[index + 1]?.at ?? at + 0.1;
				return `file ${file}\nduration ${Math.max(0.001, next - at).toFixed(3)}`;
			})
		);
		await writeFile(path.join(folder, "list.txt"), list.join("\n"));
		const { height, width, x, y } = region;
		await run("ffmpeg", [
			..."-v error -y -f concat -safe 0 -i".split(" "),
			path.join(folder, "list.txt"),
			"-vf",
			`fps=24,crop=${width}:${height}:${Math.max(0, x)}:${y},scale=${CLIP_WIDTH}:-2:flags=lanczos`,
			..."-an -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart".split(
				" "
			),
			target,
		]);
	} finally {
		await rm(folder, { recursive: true, force: true });
	}
}

async function take(browser: Browser, item: PlannedCapture): Promise<Capture> {
	const page = await openPage(browser, item);
	try {
		const region = await findRegion(page, item);
		const { data } = await page.send("Page.captureScreenshot", {
			format: "png",
			// In page coordinates, while the region is relative to the window.
			clip: {
				...region,
				y: region.y + (await page.evaluate("scrollY")),
				scale: WIDTHS[2] / (region.width * 2),
			},
		});
		const blank = await browser.open();
		const files = await toWebp(blank, data);
		await blank.close();

		const folder = path.join(OUTPUT, item.slug);
		await mkdir(folder, { recursive: true });
		// Recorded before anything is written, so a failed clip changes nothing.
		await record(page, item, region, path.join(folder, `${item.name}.mp4`));
		await Promise.all(
			files.map((file, index) =>
				writeFile(path.join(folder, `${item.name}-${WIDTHS[index]}.webp`), file)
			)
		);
		return {
			name: item.name,
			title: item.title,
			sourceUrl: item.url,
			capturedOn: new Date().toISOString().slice(0, 10),
			viewport: item.viewport,

			...(item.motion ? { clip: true } : {}),
		};
	} finally {
		await page.close();
	}
}

async function main(): Promise<void> {
	const slugs = process.argv.slice(2);
	const wanted = plan.filter(
		({ name, slug }) =>
			slugs.length === 0 ||
			slugs.includes(slug) ||
			slugs.includes(`${slug}/${name}`)
	);
	if (wanted.length === 0) {
		throw new Error(`Nothing in plan.ts matches ${slugs.join(", ")}`);
	}
	const previous = capturesSchema.parse(
		JSON.parse(await readFile(MANIFEST, "utf-8"))
	);
	const taken = new Map<PlannedCapture, Capture>();
	const failures: string[] = [];
	const browser = await launch();
	const queue = [...wanted];
	async function work(): Promise<void> {
		const item = queue.shift();
		if (!item) {
			return;
		}
		try {
			taken.set(item, await take(browser, item));
			console.log(`${item.slug}/${item.name}`);
		} catch (error) {
			failures.push(
				`${item.slug}/${item.name}: ${error instanceof Error ? error.message : String(error)}`
			);
		}
		await work();
	}
	await Promise.all(Array.from({ length: PARALLEL }, work));
	await browser.close();

	// Plan order, so the first capture of a library is its card picture.
	const captures: Record<string, Capture[]> = {};
	for (const item of plan) {
		const capture =
			taken.get(item) ??
			previous[item.slug]?.find(({ name }) => name === item.name);
		if (capture) {
			(captures[item.slug] ??= []).push(capture);
		}
	}
	await writeFile(
		MANIFEST,
		`${JSON.stringify(capturesSchema.parse(captures), null, "\t")}\n`
	);
	console.log(`Saved ${taken.size} of ${wanted.length}.`);
	if (failures.length > 0) {
		console.error(`Kept the old picture:\n${failures.join("\n")}`);
		process.exitCode = 1;
	}
}

await main();
// Chrome can leave a pipe open.
process.exit();
