// Sent with every response. src/start.ts adds them to what the Worker answers,
// public/_headers repeats them for static files; a test compares the two.
export const securityHeaders = {
	"X-Content-Type-Options": "nosniff",
	"Referrer-Policy": "strict-origin-when-cross-origin",
	"Permissions-Policy": "camera=(), microphone=(), geolocation=()",
	"X-Frame-Options": "DENY",
} as const;
