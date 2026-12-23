// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const workersWaitUntil = vi.hoisted(() =>
	vi.fn<(promise: Promise<unknown>) => void>()
);

vi.mock(import("cloudflare:workers"), () => ({ waitUntil: workersWaitUntil }));

// `isWorkers` is read at import, so each test loads a fresh module.
async function loadWaitUntil(userAgent: string) {
	vi.stubGlobal("navigator", { userAgent });
	vi.resetModules();
	const { waitUntil } = await import("./cloudflare.server");
	return waitUntil;
}

const failure = new Error("refresh failed");

describe("waitUntil", () => {
	beforeEach(() => {
		workersWaitUntil.mockReset();
		vi.spyOn(console, "error").mockReturnValue();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it("logs a rejection outside Workers instead of leaving it unhandled", async () => {
		const waitUntil = await loadWaitUntil("Node.js/24");
		waitUntil(Promise.reject(failure));
		await vi.waitFor(() => {
			expect(console.error).toHaveBeenCalledWith("waitUntil failed:", failure);
		});
		expect(workersWaitUntil).not.toHaveBeenCalled();
	});

	it("hands workerd a promise that cannot reject", async () => {
		const waitUntil = await loadWaitUntil("Cloudflare-Workers");
		waitUntil(Promise.reject(failure));
		expect(workersWaitUntil).toHaveBeenCalledOnce();
		await expect(workersWaitUntil.mock.calls[0]?.[0]).resolves.toBeUndefined();
		expect(console.error).toHaveBeenCalledWith("waitUntil failed:", failure);
	});

	it("does not throw outside a request context", async () => {
		workersWaitUntil.mockImplementation(() => {
			throw new Error("no ExecutionContext");
		});
		const waitUntil = await loadWaitUntil("Cloudflare-Workers");
		expect(() => waitUntil(Promise.resolve())).not.toThrow();
	});
});
