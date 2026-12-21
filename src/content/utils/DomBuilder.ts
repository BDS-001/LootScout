export type DomChild = string | number | HTMLElement | null | undefined;

export function createElement<K extends keyof HTMLElementTagNameMap>(
	tagName: K,
	className?: string
): HTMLElementTagNameMap[K] {
	const element = document.createElement(tagName);
	if (className) element.className = className;
	return element;
}

export function setText<T extends HTMLElement>(element: T, text: string | number): T {
	element.textContent = String(text);
	return element;
}

export function setAttribute<T extends HTMLElement>(element: T, name: string, value: string): T {
	element.setAttribute(name, value);
	return element;
}

export function addChild<T extends HTMLElement>(element: T, ...children: DomChild[]): T {
	children.forEach((child) => {
		if (!child) return;

		if (typeof child === 'string' || typeof child === 'number') {
			element.appendChild(document.createTextNode(String(child)));
		} else {
			element.appendChild(child);
		}
	});
	return element;
}

export function onClick<T extends HTMLElement>(
	element: T,
	handler: (event: MouseEvent) => void
): T {
	element.addEventListener('click', handler);
	return element;
}

export const dom = {
	div: (className?: string) => createElement('div', className),
	span: (className?: string) => createElement('span', className),
	button: (className?: string) =>
		setAttribute(createElement('button', className), 'type', 'button'),
	a: (href: string, className?: string) =>
		setAttribute(createElement('a', className), 'href', href),
};

export function clearElement(element: HTMLElement): void {
	while (element.firstChild) {
		element.removeChild(element.firstChild);
	}
}

export function replaceElementContent(element: HTMLElement, ...newChildren: HTMLElement[]): void {
	clearElement(element);
	newChildren.forEach((child) => element.appendChild(child));
}
