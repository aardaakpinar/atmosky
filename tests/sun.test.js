import test from "node:test";
import assert from "node:assert/strict";
import { sunTimesUTC, isNightBySun } from "../src/sun.js";

test("İstanbul, 8 Aralık: gündüz ~5.2–14.6 UTC", () => {
	const { sunrise, sunset } = sunTimesUTC(new Date("2026-12-08T12:00:00Z"), 41.01, 28.97);
	assert.ok(Math.abs(sunrise - 5.25) < 0.5, `sunrise ${sunrise}`);
	assert.ok(Math.abs(sunset - 14.6) < 0.5, `sunset ${sunset}`);
});

test("gece/gündüz ayrımı", () => {
	assert.equal(isNightBySun(new Date("2026-12-08T15:30:00Z"), 41.01, 28.97), true);
	assert.equal(isNightBySun(new Date("2026-12-08T09:00:00Z"), 41.01, 28.97), false);
});

test("kutup gecesinde null", () => {
	assert.equal(sunTimesUTC(new Date("2026-12-21T12:00:00Z"), 80, 0).sunrise, null);
});
