import {
	createCsrfMiddleware,
	createMiddleware,
	createStart,
} from "@tanstack/react-start";

import { securityHeaders } from "@/lib/security-headers";

// Static files never reach the Worker; public/_headers covers those.
const securityHeadersMiddleware = createMiddleware().server(async (context) => {
	const result = await context.next();
	for (const [name, value] of Object.entries(securityHeaders)) {
		result.response.headers.set(name, value);
	}
	return result;
});

// Defining a start instance turns off Start's built-in CSRF check, so it is
// listed here.
const csrfMiddleware = createCsrfMiddleware({
	filter: ({ handlerType }) => handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
	requestMiddleware: [securityHeadersMiddleware, csrfMiddleware],
}));
