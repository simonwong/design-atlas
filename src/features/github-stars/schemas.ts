// `zod/mini` because the browser validates the API response too.
import { z } from "zod/mini";

const countSchema = z.int().check(z.nonnegative());

// Response of /api/github-stars, and the value kept in the edge cache.
export const githubStarsSchema = z.object({
	// "live": GitHub answered. "snapshot": the counts come from the build.
	source: z.enum(["live", "snapshot"]),
	fetchedAt: z.iso.datetime(),
	// "owner/repo" to star count, for every repository in the catalog.
	counts: z.record(z.string(), countSchema),
});

export type GithubStars = z.infer<typeof githubStarsSchema>;
export type StarCounts = GithubStars["counts"];
