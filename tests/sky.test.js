import test from "node:test";
import assert from "node:assert/strict";
import { installDom, mockEl } from "./helpers.js";

installDom();
const { createSky } = await import("../src/index.js");

const fixed = (iso) => new Date(iso);

test("kış gecesi: kar + yıldız", () => {
	const c = mockEl();
	const sky = createSky(c, { date: fixed("2026-12-08T20:00:00"), night: { from: 18, to: 7, stars: 12 } });
	const [skyLayer, weatherLayer] = c.children;
	assert.equal(skyLayer.children.length, 12);
	assert.equal(weatherLayer.children.length, 40);
	sky.destroy();
});

test("update() ve force", () => {
	const c = mockEl();
	const sky = createSky(c, { preset: "none", night: false });
	assert.equal(c.children[1].children.length, 0);
	sky.update({ force: { weather: "rain" } });
	assert.ok(c.children[1].children.length > 0);
	sky.destroy();
});

test("exclusive olay hava efektini engeller", () => {
	const c = mockEl();
	const sky = createSky(c, {
		date: fixed("2026-12-08T12:00:00"),
		night: false,
		events: [{ date: "12-08", effect: "fireworks", exclusive: true }],
	});
	assert.equal(c.children[1].children.length, 0);
	sky.destroy();
});

test("reduced motion: hiçbir şey üretilmez", async () => {
	installDom({ reduceMotion: true });
	const c = mockEl();
	const sky = createSky(c, { date: fixed("2026-12-08T20:00:00") });
	assert.equal(c.children[0].children.length + c.children[1].children.length, 0);
	sky.destroy();
	installDom();
});

test("container yoksa hata", () => {
	assert.throws(() => createSky(null), /container/);
});
