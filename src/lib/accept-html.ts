// TanStack Start answers a page request with a 500 when its Accept header lists
// neither text/html nor */*. Coding agents and link checkers send such headers,
// for example `Accept: text/markdown`. HTTP lets a server ignore Accept, so those
// requests get the page.
export function acceptHtml(request: Request): Request {
	const accept = request.headers.get("Accept");
	const isRead = request.method === "GET" || request.method === "HEAD";
	if (!accept || !isRead || /text\/html|\*\/\*/u.test(accept)) {
		return request;
	}
	const headers = new Headers(request.headers);
	headers.set("Accept", `${accept}, */*;q=0.1`);
	return new Request(request, { headers });
}
