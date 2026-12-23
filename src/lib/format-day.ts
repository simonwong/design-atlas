const dayFormat = new Intl.DateTimeFormat("en-US", {
	dateStyle: "medium",
	timeZone: "UTC",
});

// "2026-12-23" → "Dec 23, 2026", the same on the server and in every time zone.
export function formatDay(isoDate: string): string {
	return dayFormat.format(new Date(isoDate));
}
