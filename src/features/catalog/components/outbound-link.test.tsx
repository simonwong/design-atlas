import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OutboundLink } from "./outbound-link";

describe(OutboundLink, () => {
	it("opens in a new tab without a referrer", () => {
		render(<OutboundLink href="https://example.com">Site</OutboundLink>);
		const link = screen.getByRole("link", { name: /Site/u });
		expect(link.getAttribute("rel")).toBe("noopener noreferrer");
		expect(link.getAttribute("target")).toBe("_blank");
	});

	it("goes to the referral link and marks it as sponsored", () => {
		render(
			<OutboundLink
				href="https://example.com/pricing"
				referralUrl="https://example.com/pricing?ref=atlas"
			>
				Offer
			</OutboundLink>
		);
		const link = screen.getByRole("link", { name: /Offer/u });
		expect(link.getAttribute("rel")).toBe("sponsored noopener noreferrer");
		expect(link.getAttribute("href")).toBe(
			"https://example.com/pricing?ref=atlas"
		);
	});
});
