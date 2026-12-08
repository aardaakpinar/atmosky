import { registry } from "./effects.js";
import { presets } from "./presets.js";
import {
	getParts,
	pickWeather,
	pickEvents,
	isNightByHours,
} from "./schedule.js";
import { isNightBySun } from "./sun.js";

export { presets, registerPreset } from "./presets.js";
export { sunTimesUTC } from "./sun.js";
export { registry as effects } from "./effects.js";

const DEFAULTS = {
	preset: "northern-temperate",
	weather: undefined, // verilirse preset'in weather kurallarını ezer
	events: undefined, // verilirse preset'in events kurallarını ezer
	// Gece: saat aralığı, "auto" (latitude/longitude gerekir) veya false
	night: { from: 18, to: 7, stars: 30, meteorChance: 0.07, meteorEvery: 10000 },
	timeZone: undefined, // örn. "Europe/Istanbul"; verilmezse tarayıcı saati
	latitude: undefined,
	longitude: undefined,
	force: undefined, // test: { weather: "snow", night: true, event: "fireworks" }
	respectReducedMotion: true,
	date: undefined, // test: sabit bir Date
};

/**
 * Bir kapsayıcıya gökyüzü/hava efektlerini bağlar.
 * @returns {{ refresh(): void, update(opts): void, destroy(): void }}
 */
export function createSky(container, userOptions = {}) {
	if (!container) throw new Error("atmosky: container bulunamadı");
	let opts = merge(DEFAULTS, userOptions);
	let stops = [];
	let hourly;

	if (getComputedStyle(container).position === "static")
		container.style.position = "relative";
	container.classList.add("atmosky");

	const skyLayer = layer("sfx-sky");
	const weatherLayer = layer("sfx-weather");
	function layer(cls) {
		const el = document.createElement("div");
		el.className = `sfx-layer ${cls}`;
		el.setAttribute("aria-hidden", "true");
		container.appendChild(el);
		return el;
	}

	const layers = { sky: skyLayer, weather: weatherLayer };
	const start = (name, layerName, ...args) => {
		const fx = registry[name];
		if (!fx) return console.warn(`atmosky: bilinmeyen efekt "${name}"`);
		stops.push(fx.run(layers[layerName ?? fx.layer], ...args));
	};

	function clear() {
		stops.forEach((s) => s());
		stops = [];
	}

	function render() {
		clear();
		if (
			opts.respectReducedMotion &&
			typeof matchMedia === "function" &&
			matchMedia("(prefers-reduced-motion: reduce)").matches
		)
			return;

		const preset = presets[opts.preset] ?? presets["northern-temperate"];
		const weatherRules = opts.weather ?? preset.weather;
		const eventRules = opts.events ?? preset.events;
		const now = opts.date ?? new Date();
		const parts = getParts(now, opts.timeZone);

		// Özel günler
		const events = pickEvents(eventRules, parts);
		if (opts.force?.event) events.push({ effect: opts.force.event });
		for (const ev of events) start(ev.effect, undefined, ev);

		// Hava durumu (özel gün varsa ve `exclusive: true` ise hava efekti atlanır)
		const exclusive = events.some((e) => e.exclusive);
		const w = opts.force?.weather
			? { effect: opts.force.weather }
			: !exclusive && pickWeather(weatherRules, parts);
		if (w) start(w.effect, undefined, w.count, w);

		// Gece
		const night = opts.force?.night ?? isNight(now, parts);
		if (night && opts.night) {
			const n = typeof opts.night === "object" ? opts.night : DEFAULTS.night;
			start("stars", "sky", n.stars ?? 30);
			start("meteors", "sky", { chance: n.meteorChance, every: n.meteorEvery });
		}
	}

	function isNight(now, parts) {
		if (!opts.night) return false;
		if (opts.night === "auto") {
			if (opts.latitude == null || opts.longitude == null) {
				console.warn(
					'atmosky: night:"auto" için latitude/longitude gerekli; saat tabanlıya dönüldü.',
				);
				return isNightByHours(parts.hour);
			}
			return (
				isNightBySun(now, opts.latitude, opts.longitude) ??
				isNightByHours(parts.hour)
			);
		}
		return isNightByHours(parts.hour, opts.night);
	}

	render();
	// Saat/gün değişimini yakala (gece-gündüz geçişi için)
	hourly = setInterval(render, 15 * 60 * 1000);

	return {
		refresh: render,
		update(next) {
			opts = merge(opts, next);
			render();
		},
		destroy() {
			clearInterval(hourly);
			clear();
			skyLayer.remove();
			weatherLayer.remove();
			container.classList.remove("atmosky");
		},
	};
}

/** `data-sky` içeren tüm öğelere bağlar. Seçenekler data-sky='{"preset":"mediterranean"}' (JSON). */
export function mountAll(selector = "[data-sky]") {
	return [...document.querySelectorAll(selector)].map((el) => {
		let o = {};
		try {
			o = JSON.parse(el.getAttribute("data-sky") || "{}");
		} catch {
			console.warn("atmosky: geçersiz data-sky JSON", el);
		}
		return createSky(el, o);
	});
}

function merge(a, b) {
	const out = { ...a };
	for (const [k, v] of Object.entries(b ?? {})) {
		out[k] =
			v &&
			typeof v === "object" &&
			!Array.isArray(v) &&
			typeof a[k] === "object" &&
			a[k] !== null &&
			!Array.isArray(a[k])
				? { ...a[k], ...v }
				: v;
	}
	return out;
}
