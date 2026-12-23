import { createFileRoute, notFound } from "@tanstack/react-router";

import {
	bodyLinkClass,
	CheckList,
	FitList,
	listHeadingClass,
	sectionHeadingClass,
} from "@/components/atlas";
import { OutboundLink } from "@/features/catalog";
import {
	getGuideline,
	GuidelineExports,
	GuidelineFile,
	GuidelineRow,
	guidelines,
	GuidelineSheet,
} from "@/features/guidelines";
import { formatDay } from "@/lib/format-day";
import { webPageJsonLd } from "@/lib/json-ld";
import { absoluteUrl, seo } from "@/lib/seo";
import { cn } from "@/lib/utils";

import { missingSeo } from "../-components/entry-seo";

export const Route = createFileRoute("/guidelines/$slug")({
	loader: ({ params }) => {
		const guideline = getGuideline(params.slug);
		if (!guideline) {
			throw notFound();
		}
		// The tokens are in the page's code already; the slug is enough here.
		return { slug: guideline.slug };
	},
	head: ({ loaderData, params }) => {
		const path = `/guidelines/${params.slug}`;
		const guideline = loaderData && getGuideline(loaderData.slug);
		if (!guideline) {
			return missingSeo(path);
		}
		return seo({
			path,
			title: guideline.seoTitle,
			description: guideline.seoDescription,
			jsonLd: [
				webPageJsonLd({
					name: guideline.name,
					path,
					description: guideline.summary,
					about: [
						{
							name: guideline.name,
							url: guideline.sourceUrl ?? absoluteUrl(path),
						},
					],
					dateModified: guideline.checkedOn,
				}),
			],
		});
	},
	component: GuidelinePage,
});

function GuidelinePage() {
	const { slug } = Route.useLoaderData();
	const guideline = getGuideline(slug);
	if (!guideline) {
		return null;
	}
	const others = guidelines.filter((other) => other.slug !== slug);

	return (
		<div className="page-shell space-y-18 pt-8 pb-20 md:space-y-24 md:pt-11 md:pb-28">
			<article className="space-y-18 md:space-y-24">
				<div className="grid grid-cols-1 items-start gap-x-8 gap-y-8 xl:grid-cols-3">
					<div className="space-y-6 xl:sticky xl:top-20">
						<header>
							<h1 className="text-[clamp(36px,3.2vw,50px)] leading-[1.05] font-semibold tracking-[-0.04em] text-balance break-words xl:-mt-1.5">
								{guideline.name}
							</h1>
							<p className="mt-2.5 max-w-[46ch] text-lg leading-6.5 tracking-[-0.012em] text-pretty md:text-xl md:leading-7">
								{guideline.tagline}
							</p>
						</header>
						<section>
							<h2 className="mb-2 text-[15px] leading-5.5 font-semibold">
								DESIGN.md{" "}
								<span className="font-normal text-muted-foreground">
									for your coding agent
								</span>
							</h2>
							<GuidelineFile guideline={guideline} />
						</section>
						<div className="space-y-4">
							<FitList fits items={guideline.bestFor} />
							<FitList fits={false} items={guideline.notIdealFor} />
						</div>
						<p className="max-w-[60ch] text-sm leading-5.5 text-pretty text-muted-foreground">
							{guideline.attributionNote} Checked{" "}
							<time
								className="whitespace-nowrap"
								dateTime={guideline.checkedOn}
							>
								{formatDay(guideline.checkedOn)}
							</time>
							.
							{guideline.sourceUrl ? (
								<>
									{" "}
									<OutboundLink
										className={bodyLinkClass}
										href={guideline.sourceUrl}
									>
										Read the original
									</OutboundLink>
								</>
							) : null}
						</p>
					</div>
					<GuidelineSheet
						className="min-w-0 xl:col-span-2"
						guideline={guideline}
					/>
				</div>

				<div className="grid grid-cols-1 gap-x-8 gap-y-12 lg:grid-cols-2">
					<section>
						<h2 className={listHeadingClass}>About {guideline.name}</h2>
						<p className="mt-3 max-w-[62ch] text-[17px] leading-7 text-pretty">
							{guideline.summary}
						</p>
						<h2 className={cn(listHeadingClass, "mt-8")}>Our take</h2>
						<p className="mt-3 max-w-[62ch] text-[17px] leading-7 text-pretty">
							{guideline.verdict}
						</p>
						<div className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2">
							<CheckList heading="Do" items={guideline.dos} />
							<CheckList heading="Avoid" items={guideline.donts} />
						</div>
					</section>
					<section aria-labelledby="exports-heading" className="min-w-0">
						<h2 className={cn(listHeadingClass, "mb-1")} id="exports-heading">
							Copy the tokens
						</h2>
						<GuidelineExports guideline={guideline} />
					</section>
				</div>
			</article>

			<section>
				<h2 className={cn(sectionHeadingClass, "mb-7")}>Other guidelines</h2>
				<ul className="divide-y border-y">
					{others.map((other) => (
						<li key={other.id}>
							<GuidelineRow guideline={other} />
						</li>
					))}
				</ul>
			</section>
		</div>
	);
}
