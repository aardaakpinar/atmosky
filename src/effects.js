/** Saf DOM efektleri. Her biri bir `stop()` (temizleme) fonksiyonu döner. */

const rnd = (min, max) => min + Math.random() * (max - min);

function spawn(parent, className, style) {
	const el = document.createElement("div");
	el.className = className;
	style?.(el);
	parent.appendChild(el);
	return el;
}

/** Bir kez oluşturulan, sürekli akan parçacıklar (yağmur/kar/yıldız). */
function particles(parent, n, cls, style) {
	const els = [];
	for (let i = 0; i < n; i += 1) els.push(spawn(parent, cls, style));
	return () => els.forEach((e) => e.remove());
}

export function rain(layer, count = 40, opts = {}) {
	return particles(layer, count, "sfx-rain", (el) => {
		el.style.left = `${Math.random() * 100}%`;
		el.style.animationDuration = `${rnd(0.5, 1) / (opts.speed ?? 1)}s`;
		el.style.animationDelay = `${Math.random() * 2}s`;
	});
}

export function snow(layer, count = 40, opts = {}) {
	return particles(layer, count, "sfx-snow", (el) => {
		el.style.left = `${Math.random() * 100}%`;
		el.style.animationDuration = `${rnd(5, 10) / (opts.speed ?? 1)}s`;
		el.style.animationDelay = `${Math.random() * 5}s`;
	});
}

export function stars(layer, count = 30) {
	return particles(layer, count, "sfx-star", (el) => {
		const size = rnd(1, 3);
		el.style.top = `${Math.random() * 100}%`;
		el.style.left = `${Math.random() * 100}%`;
		el.style.width = `${size}px`;
		el.style.height = `${size}px`;
		el.style.setProperty("--dirX", Math.random() > 0.5 ? "1" : "-1");
		el.style.setProperty("--dirY", Math.random() > 0.5 ? "1" : "-1");
		el.style.animationDuration = `${rnd(1, 4)}s, ${rnd(5, 10)}s`;
	});
}

function meteor(layer, timers) {
	const el = spawn(layer, "sfx-meteor", (m) => {
		m.style.top = "-50px";
		m.style.left = `${Math.random() * 100}%`;
		m.style.animation = `${Math.random() < 0.5 ? "sfx-meteor-1" : "sfx-meteor-2"} 2s linear forwards`;
	});
	timers.add(setTimeout(() => el.remove(), 2500));
}

/** Her `every` ms'de `chance` olasılıkla meteor düşürür. */
export function meteors(layer, { chance = 0.07, every = 10000 } = {}) {
	const timers = new Set();
	const id = setInterval(() => {
		if (!document.hidden && Math.random() < chance) meteor(layer, timers);
	}, every);
	return () => {
		clearInterval(id);
		timers.forEach(clearTimeout);
		layer.querySelectorAll(".sfx-meteor").forEach((e) => e.remove());
	};
}

const COLORS = ["#FF3C38", "#FFAD33", "#33FFBD", "#3380FF", "#C833FF"];

export function fireworks(layer, { interval = 1000, colors = COLORS } = {}) {
	const timers = new Set();
	const launch = () => {
		if (document.hidden) return;
		const color = colors[Math.floor(Math.random() * colors.length)];
		const fw = spawn(layer, "sfx-firework", (el) => {
			el.style.left = `${Math.random() * 100}%`;
			el.style.top = "calc(100% - 20px)";
			el.style.setProperty("--color", color);
		});
		timers.add(
			setTimeout(() => {
				for (let i = 0; i < 8; i += 1) {
					const angle = (i / 8) * 2 * Math.PI;
					const dist = rnd(50, 100);
					const ex = spawn(layer, "sfx-explosion", (el) => {
						el.style.left = fw.style.left;
						el.style.top = "50%";
						el.style.setProperty("--x", `${Math.cos(angle) * dist}px`);
						el.style.setProperty("--y", `${Math.sin(angle) * dist}px`);
						el.style.setProperty("--color", color);
					});
					timers.add(setTimeout(() => ex.remove(), 800));
				}
				fw.remove();
			}, 800),
		);
	};
	const id = setInterval(launch, interval);
	return () => {
		clearInterval(id);
		timers.forEach(clearTimeout);
		layer.querySelectorAll(".sfx-firework,.sfx-explosion").forEach((e) => e.remove());
	};
}

/** Efekt adı → { layer: "weather" | "sky", run } */
export const registry = {
	rain: { layer: "weather", run: rain },
	snow: { layer: "weather", run: snow },
	fireworks: { layer: "sky", run: fireworks },
	stars: { layer: "sky", run: stars },
	meteors: { layer: "sky", run: meteors },
};
