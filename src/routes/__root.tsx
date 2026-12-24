import type { QueryClient } from "@tanstack/react-query";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { useState } from "react";

import { SiteFooter, SiteHeader } from "@/components/atlas";
import { LoadError } from "@/components/load-error";
import { OnDemand, preload } from "@/components/on-demand";
import { RouteAnnouncer } from "@/components/route-announcer";
import { SearchActionsProvider, useSearchHotkey } from "@/features/search";
import type { SearchActions } from "@/features/search";
import { MAIN_CONTENT_ID } from "@/lib/main-content";
import { seo } from "@/lib/seo";
import { site } from "@/lib/site";
import { themeScript } from "@/lib/theme";

import appCss from "../styles.css?url";

// The palette and the data it searches are a chunk of their own. It loads when a
// visitor reaches for the search button, or at once with the shortcut.
const loadSearchPalette = () => import("./-components/search-palette");

interface MyRouterContext {
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
	head: () => ({
		// Defaults for every page. Routes override them tag by tag with
		// `head: () => seo({...})`, which also adds their canonical link.
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				// The page runs under the notch, and the keyboard shrinks the layout.
				content:
					"width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
			},
			...seo({ path: "/" }).meta,
		],
		links: [
			{ rel: "stylesheet", href: appCss },
			{ rel: "icon", href: "/favicon.ico", sizes: "32x32" },
			{ rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
			{ rel: "apple-touch-icon", href: "/logo192.png" },
			{ rel: "manifest", href: "/manifest.json" },
		],
		scripts: [
			// Before the first paint, so a dark page never flashes white.
			{ children: themeScript },
			// Decodes the font inside the stylesheet before the first paint. Browsers
			// do it after the first text otherwise, and that text would move.
			{ children: 'document.fonts.load("1em Inter")' },
		],
	}),
	shellComponent: RootDocument,
	component: RootLayout,
});

function RootDocument({ children }: { children: React.ReactNode }) {
	return (
		// The theme script adds a class before React sees the page.
		<html lang="en" suppressHydrationWarning>
			<head>
				<HeadContent />
				{/* Not in `head.meta`: the router keeps one tag per name. */}
				<meta
					name="theme-color"
					media="(prefers-color-scheme: light)"
					content={site.themeColors.light}
				/>
				<meta
					name="theme-color"
					media="(prefers-color-scheme: dark)"
					content={site.themeColors.dark}
				/>
			</head>
			<body className="bg-background font-sans text-foreground antialiased">
				{children}
				<Scripts />
			</body>
		</html>
	);
}

function RootLayout() {
	const [searchOpen, setSearchOpen] = useState(false);
	// Stays mounted after the first use, so its code runs only once.
	const [searchUsed, setSearchUsed] = useState(false);
	useSearchHotkey(setSearchOpen);
	if (searchOpen && !searchUsed) {
		setSearchUsed(true);
	}
	function handleOpenSearch() {
		setSearchOpen(true);
	}
	function handleSearchIntent() {
		// oxlint-disable-next-line typescript/no-floating-promises -- preload() reports nothing by design
		preload(loadSearchPalette);
	}
	const searchActions: SearchActions = {
		open: handleOpenSearch,
		prepare: handleSearchIntent,
	};

	return (
		<div className="flex min-h-svh flex-col">
			<a
				className="fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground focus:translate-y-0"
				href={`#${MAIN_CONTENT_ID}`}
			>
				Skip to content
			</a>
			<SiteHeader
				onOpenSearch={handleOpenSearch}
				onSearchIntent={handleSearchIntent}
			/>
			<main className="flex-1 outline-none" id={MAIN_CONTENT_ID} tabIndex={-1}>
				<SearchActionsProvider value={searchActions}>
					<Outlet />
				</SearchActionsProvider>
			</main>
			<SiteFooter
				issuesUrl={site.issuesUrl}
				submissionUrl={site.submissionUrl}
			/>
			<RouteAnnouncer />
			{searchUsed ? (
				<OnDemand
					renderError={(retry) =>
						searchOpen ? (
							<LoadError
								onClose={() => {
									setSearchOpen(false);
								}}
								onRetry={retry}
								subject="Search"
							/>
						) : null
					}
					load={loadSearchPalette}
					viewProps={{ onOpenChange: setSearchOpen, open: searchOpen }}
				/>
			) : null}
		</div>
	);
}
