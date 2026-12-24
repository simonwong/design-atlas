import { Link } from "@tanstack/react-router";

import { primaryNav, site } from "@/lib/site";

import { BrandLink } from "./brand-mark";
import { bodyLinkClass } from "./class-names";

interface SiteFooterProps {
	// GitHub issue form for nominating an entry.
	submissionUrl: string;
	// Where the owner of a picture can ask for its removal.
	issuesUrl: string;
}

const linkClass =
	"inline-block py-1 text-[15px] leading-5.5 text-ink-2 underline-offset-4 transition-colors hover:text-foreground hover:underline active:text-foreground active:underline pointer-coarse:py-2";

export function SiteFooter({ issuesUrl, submissionUrl }: SiteFooterProps) {
	return (
		<footer className="bg-background pb-[env(safe-area-inset-bottom)]">
			<div className="page-shell grid gap-x-6 gap-y-10 py-12 md:grid-cols-12 md:py-16">
				<div className="md:col-span-5">
					<BrandLink />
					<p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink-2">
						Real pictures, license terms and honest limits for React UI
						libraries, design guidelines and agent skills.
					</p>
					<p className="mt-4 text-sm text-muted-foreground">
						© 2026 {site.brandDomain}
					</p>
				</div>
				<nav aria-label="Footer" className="md:col-span-3">
					<ul className="grid grid-cols-2 gap-x-6 gap-y-1 md:grid-cols-1">
						{primaryNav.map(({ href, label }) => (
							<li key={href}>
								<Link className={linkClass} to={href}>
									{label}
								</Link>
							</li>
						))}
						<li>
							<a className={linkClass} href={submissionUrl} rel="noreferrer">
								Suggest on GitHub
							</a>
						</li>
					</ul>
				</nav>
				<div className="space-y-2 text-sm leading-relaxed text-muted-foreground md:col-span-4">
					<p>
						Library pictures are captured from each project’s own public pages.
						Skill packs and inspiration sites show the share image they publish.
						If a picture is yours and you want it removed,{" "}
						<a
							className={bodyLinkClass}
							href={issuesUrl}
							rel="noopener noreferrer"
						>
							open an issue
						</a>
						.
					</p>
					<p>No sponsored picks, and no link here pays us.</p>
				</div>
			</div>
		</footer>
	);
}
