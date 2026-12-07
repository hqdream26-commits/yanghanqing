export {};

const attempts = new WeakMap<HTMLButtonElement, number>();

function emailButton(target: EventTarget | null): HTMLButtonElement | null {
	return target instanceof Element ? target.closest("button[data-copy-email]") : null;
}

async function copyEmail(button: HTMLButtonElement, onClick: boolean) {
	const email = button.dataset.copyEmail;
	if (!email) return;
	const attempt = (attempts.get(button) ?? 0) + 1;
	attempts.set(button, attempt);
	let message: string;
	try {
		await navigator.clipboard.writeText(email);
		message = "邮箱已复制";
	} catch {
		if (attempts.get(button) !== attempt) return;
		message = "点击复制邮箱";
		if (onClick) window.prompt("请手动复制邮箱地址", email);
	}
	if (attempts.get(button) !== attempt) return;
	const label = button.querySelector("[data-copy-label]");
	button.title = message;
	if (label) label.textContent = message;
	window.setTimeout(() => {
		if (attempts.get(button) !== attempt) return;
		button.title = "点击复制邮箱";
		if (label) label.textContent = "点击复制";
	}, 1800);
}

// Delegate to the document so Swup can replace either card without rebinding.
document.addEventListener("click", (event) => {
	const button = emailButton(event.target);
	if (button) void copyEmail(button, true);
});

document.addEventListener("pointerover", (event) => {
	if (event.pointerType !== "mouse") return;
	const button = emailButton(event.target);
	if (!button || (event.relatedTarget instanceof Node && button.contains(event.relatedTarget))) return;
	void copyEmail(button, false);
});
