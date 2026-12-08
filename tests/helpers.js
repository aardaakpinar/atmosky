// Tarayıcısız test için asgari DOM taklidi.
export function mockEl() {
	return {
		children: [],
		style: { setProperty() {} },
		classList: { add() {}, remove() {} },
		className: "",
		setAttribute() {},
		appendChild(c) { this.children.push(c); },
		remove() {},
		querySelectorAll() { return []; },
	};
}
export function installDom({ reduceMotion = false } = {}) {
	globalThis.document = { createElement: mockEl, hidden: false };
	globalThis.getComputedStyle = () => ({ position: "relative" });
	globalThis.matchMedia = () => ({ matches: reduceMotion });
}
