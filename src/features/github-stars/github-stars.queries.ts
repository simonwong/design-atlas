import { queryOptions } from "@tanstack/react-query";

import { githubStarsSchema } from "./schemas";

const HALF_HOUR = 1000 * 60 * 30;

async function fetchGithubStars({ signal }: { signal: AbortSignal }) {
	const response = await fetch("/api/github-stars", { signal });
	if (!response.ok) {
		throw new Error(`Star counts answered ${response.status}`);
	}
	return githubStarsSchema.parse(await response.json());
}

// Read it with `useQuery` only. That never runs on the server, so rendering a
// page does not wait for GitHub: the HTML has the snapshot.
export function githubStarsQueryOptions() {
	return queryOptions({
		queryKey: ["github-stars"],
		queryFn: fetchGithubStars,
		staleTime: HALF_HOUR,
		gcTime: HALF_HOUR,
		refetchOnWindowFocus: false,
		retry: false,
	});
}
