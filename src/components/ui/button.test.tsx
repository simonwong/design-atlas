import { render, screen } from "@testing-library/react";
import { expect, describe, it } from "vitest";

import { Button } from "@/components/ui/button";

describe(Button, () => {
	it("renders its label as an accessible button", () => {
		render(<Button>Click me</Button>);

		const button = screen.getByRole("button", { name: "Click me" });

		expect(button.tagName).toBe("BUTTON");
	});
});
