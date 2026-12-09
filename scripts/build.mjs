// Bağımlılıksız build: src/*.js → dist/ (ESM, CJS, IIFE/global, CSS). `node scripts/build.mjs`
import {
	readFileSync,
	writeFileSync,
	mkdirSync,
	copyFileSync,
	rmSync,
} from "node:fs";

const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const out = (f, s) =>
	writeFileSync(new URL(`../dist/${f}`, import.meta.url), s);
rmSync(new URL("../dist/", import.meta.url), { recursive: true, force: true });
mkdirSync(new URL("../dist/", import.meta.url), { recursive: true });

const order = ["schedule", "sun", "presets", "effects", "index"];
const body = order
	.map((n) =>
		read(`src/${n}.js`)
			.replace(/^import\s+[\s\S]*?from\s*['"][^'"]+['"];?\s*$/gm, "") // strip internal imports (single/multi-line)
			.replace(/^export\s*\{[\s\S]*?\}\s*from\s*['"][^'"]+['"];?\s*$/gm, "") // yeniden export'lar
			.replace(/^export\s+(const|function|let|class)\s+/gm, "$1 "),
	)
	.join("\n");

const api = "createSky, mountAll, presets, registerPreset, sunTimesUTC";
const names = api.split(", ");
const header = "/*! atmosky — MIT */\n";

out(
	"atmosky.esm.js",
	`${header}${body}\nconst effects = registry;\nexport { ${api}, effects };\n`,
);
out(
	"atmosky.cjs",
	`${header}"use strict";\n${body}\nconst effects = registry;\nmodule.exports = { ${names.join(", ")}, effects };\n`,
);

const css = read("src/atmosky.css")
	.replace(/\/\*[\s\S]*?\*\//g, "")
	.replace(/\s+/g, " ")
	.trim();
out(
	"atmosky.iife.js",
	`${header}(function (global) {\n"use strict";\n${body}\n` +
		`const effects = registry;\n` +
		`const CSS = ${JSON.stringify(css)};\n` +
		`function injectCSS() {\n  if (document.getElementById("atmosky-css")) return;\n  const s = document.createElement("style");\n  s.id = "atmosky-css"; s.textContent = CSS; document.head.appendChild(s);\n}\n` +
		`global.SkyRain = { ${names.join(", ")}, effects, injectCSS };\n` +
		`function auto() { injectCSS(); mountAll(); }\n` +
		`if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto); else auto();\n` +
		`})(typeof window !== "undefined" ? window : globalThis);\n`,
);
copyFileSync(
	new URL("../src/atmosky.css", import.meta.url),
	new URL("../dist/atmosky.css", import.meta.url),
);
copyFileSync(
	new URL("../src/index.d.ts", import.meta.url),
	new URL("../dist/atmosky.d.ts", import.meta.url),
);
console.log("dist/ hazır");
