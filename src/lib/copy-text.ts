// Copies through a hidden textarea, for pages without the Clipboard API: plain
// http, older webviews, or a denied permission.
function copyWithTextarea(text: string): boolean {
	const textarea = document.createElement("textarea");
	textarea.value = text;
	textarea.readOnly = true;
	textarea.style.position = "fixed";
	textarea.style.opacity = "0";
	const previous = document.activeElement;
	// oxlint-disable-next-line unicorn/prefer-modern-dom-apis -- the Workers types merge into Element and hide append(Node)
	document.body.insertAdjacentElement("beforeend", textarea);
	textarea.select();
	try {
		return document.execCommand("copy");
	} catch {
		return false;
	} finally {
		textarea.remove();
		if (previous instanceof HTMLElement) {
			previous.focus();
		}
	}
}

// Resolves to whether the text reached the clipboard.
export async function copyText(text: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return copyWithTextarea(text);
	}
}
