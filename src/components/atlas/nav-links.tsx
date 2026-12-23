import { Link, useRouterState } from "@tanstack/react-router";

import { isInSection, primaryNav } from "@/lib/site";

interface NavLinksProps {
	className?: string;
	linkClassName: string;
	onNavigate?: () => void;
}

// The main sections. `aria-current` is "page" on the section's own page and
// "true" on the pages below it.
export function NavLinks({
	className,
	linkClassName,
	onNavigate,
}: NavLinksProps) {
	const pathname = useRouterState({
		select: ({ location }) => location.pathname,
	});
	return (
		<ul className={className}>
			{primaryNav.map((section) => (
				<li key={section.href}>
					<Link
						activeOptions={{ exact: true, includeSearch: false }}
						// The router replaces this with "page" on an exact match.
						aria-current={isInSection(section, pathname) ? "true" : undefined}
						className={linkClassName}
						onClick={onNavigate}
						to={section.href}
					>
						{section.label}
					</Link>
				</li>
			))}
		</ul>
	);
}
