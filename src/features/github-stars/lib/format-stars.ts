const full = new Intl.NumberFormat("en-US");

// 131,325
export function formatStars(count: number): string {
	return full.format(count);
}

// 131.3k, 1.3m. Always one decimal, so a fresher count rarely changes the width.
export function formatStarsCompact(count: number): string {
	if (count < 1000) {
		return String(count);
	}
	// 999,950 and up would round to 1000.0k.
	return count < 999_950
		? `${(count / 1000).toFixed(1)}k`
		: `${(count / 1_000_000).toFixed(1)}m`;
}
