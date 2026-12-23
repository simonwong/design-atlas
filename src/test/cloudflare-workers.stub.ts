// Stand-in for the workerd-only `cloudflare:workers` module under Vitest
// (aliased in vitest.config.ts). Tests run in Node, so there are no bindings.
export const env: Partial<Cloudflare.Env> = {};

export function waitUntil(_promise: Promise<unknown>): void {
	// No request to extend in Node; the promise just runs.
}
