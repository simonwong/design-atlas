// Public surface of the github-stars feature: star counts from the build
// snapshot, refreshed in the browser from /api/github-stars.

export { StarCount } from "./components/star-count";
export { githubStarsQueryOptions } from "./github-stars.queries";
export { formatStars, formatStarsCompact } from "./lib/format-stars";
export type { GithubStars } from "./schemas";
