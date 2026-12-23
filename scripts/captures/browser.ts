// A small Chrome DevTools Protocol client for scripts/captures/run.ts. It starts
// the installed Chrome with an empty temporary profile: no cookies, no logins.
import { spawn } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const CHROME =
	process.env.CHROME_PATH ??
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

type Params = Record<string, unknown>;
// oxlint-disable-next-line typescript/no-explicit-any -- protocol results are read field by field by the caller
type Result = any;

interface Message {
	id?: number;
	method?: string;
	params?: Params;
	result?: Result;
	error?: { message: string };
	sessionId?: string;
}

export interface Page {
	send: (method: string, params?: Params) => Promise<Result>;
	evaluate: (expression: string) => Promise<Result>;
	on: (listener: (method: string, params: Params) => void) => void;
	close: () => Promise<void>;
}

export interface Browser {
	open: () => Promise<Page>;
	close: () => Promise<void>;
}

async function start(profile: string): Promise<[ChildProcess, string]> {
	const chrome = spawn(
		CHROME,
		[
			"--headless=new",
			"--remote-debugging-port=0",
			`--user-data-dir=${profile}`,
			"--lang=en-US",
			"--hide-scrollbars",
			"--mute-audio",
			"--no-first-run",
			"about:blank",
		],
		{ stdio: ["ignore", "ignore", "pipe"] }
	);
	// oxlint-disable-next-line promise/avoid-new -- turns events into a promise
	const url = await new Promise<string>((resolve, reject) => {
		let log = "";
		const timer = setTimeout(() => {
			chrome.kill();
			reject(new Error("Chrome did not start within 20 seconds"));
		}, 20_000);
		chrome.on("error", reject);
		chrome.stderr?.on("data", (chunk) => {
			log += String(chunk);
			const [match] = /ws:\/\/\S+/u.exec(log) ?? [];
			if (match) {
				clearTimeout(timer);
				resolve(match);
			}
		});
	});
	return [chrome, url];
}

export async function launch(): Promise<Browser> {
	const profile = await mkdtemp(path.join(tmpdir(), "atlas-capture-"));
	const [chrome, url] = await start(profile);
	process.on("exit", () => chrome.kill());

	const socket = new WebSocket(url);
	// oxlint-disable-next-line promise/avoid-new -- turns events into a promise
	await new Promise((resolve, reject) => {
		socket.addEventListener("open", resolve, { once: true });
		socket.addEventListener("error", reject, { once: true });
	});
	let lastId = 0;
	const pending = new Map<number, (message: Message) => void>();
	const listeners = new Map<string, (m: string, p: Params) => void>();
	socket.addEventListener("message", ({ data }) => {
		const message = JSON.parse(String(data)) as Message;
		if (message.id === undefined) {
			listeners.get(message.sessionId ?? "")?.(
				message.method ?? "",
				message.params ?? {}
			);
			return;
		}
		pending.get(message.id)?.(message);
		pending.delete(message.id);
	});

	async function send(
		method: string,
		params: Params = {},
		sessionId?: string
	): Promise<Result> {
		lastId += 1;
		const id = lastId;
		// oxlint-disable-next-line promise/avoid-new -- turns events into a promise
		const answer = new Promise<Message>((resolve) => {
			pending.set(id, resolve);
		});
		socket.send(JSON.stringify({ id, method, params, sessionId }));
		const message = await Promise.race([answer, sleep(30_000, null)]);
		if (!message) {
			pending.delete(id);
			throw new Error(`${method} timed out`);
		}
		if (message.error) {
			throw new Error(`${method}: ${message.error.message}`);
		}
		return message.result;
	}

	return {
		open: async () => {
			// A context of its own, so no page sees what another one stored.
			const { browserContextId } = await send("Target.createBrowserContext");
			const { targetId } = await send("Target.createTarget", {
				url: "about:blank",
				browserContextId,
			});
			const { sessionId } = await send("Target.attachToTarget", {
				targetId,
				flatten: true,
			});
			const page: Page = {
				send: (method, params) => send(method, params, sessionId),
				evaluate: async (expression) => {
					const { exceptionDetails, result } = await send(
						"Runtime.evaluate",
						{ expression, awaitPromise: true, returnByValue: true },
						sessionId
					);
					if (exceptionDetails) {
						throw new Error(
							exceptionDetails.exception?.description ?? exceptionDetails.text
						);
					}
					return result.value;
				},
				on: (listener) => listeners.set(sessionId, listener),
				close: async () => {
					listeners.delete(sessionId);
					await send("Target.disposeBrowserContext", { browserContextId });
				},
			};
			return page;
		},
		close: async () => {
			socket.close();
			chrome.kill();
			await sleep(400);
			await rm(profile, { recursive: true, force: true });
		},
	};
}
