// Cloudflare Workers runtime helpers.
import { waitUntil as workersWaitUntil } from "cloudflare:workers";

// True inside workerd (`pnpm dev`, `pnpm preview` and production).
export const isWorkers =
	globalThis.navigator?.userAgent === "Cloudflare-Workers";

async function settle(promise: Promise<unknown>): Promise<void> {
	try {
		await promise;
	} catch (error) {
		console.error("waitUntil failed:", error);
	}
}

// Keeps the Worker alive until background work (e.g. a cache refresh) settles,
// without delaying the response. Outside Workers the process outlives the
// request, so the promise just runs. A rejection is logged, never rethrown:
// nobody awaits background work.
export function waitUntil(promise: Promise<unknown>): void {
	const safe = settle(promise);
	if (!isWorkers) {
		return;
	}
	try {
		workersWaitUntil(safe);
	} catch {
		// Called outside a request, where there is no ExecutionContext to extend.
		// The work is already running; failing the render would not help it.
	}
}
