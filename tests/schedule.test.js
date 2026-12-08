import test from "node:test";
import assert from "node:assert/strict";
import { presets } from "../src/presets.js";
import { getParts, matchesDate, pickWeather, pickEvents, isNightByHours } from "../src/schedule.js";

const d = (month, day, hour = 12) => ({ month, day, hour });

test("kuzey ılıman: Aralık karlı, Haziran boş", () => {
	const w = presets["northern-temperate"].weather;
	assert.equal(pickWeather(w, d(12, 8)).effect, "snow");
	assert.equal(pickWeather(w, d(10, 1)).effect, "rain");
	assert.equal(pickWeather(w, d(7, 1)), null);
});

test("güney yarımküre mevsimleri ters", () => {
	assert.equal(pickWeather(presets["southern-temperate"].weather, d(12, 8)), null);
	assert.equal(pickWeather(presets["southern-temperate"].weather, d(7, 1)).effect, "snow");
});

test("yıl sonunu aşan aralık", () => {
	const r = { from: "12-15", to: "01-10" };
	assert.ok(matchesDate(r, d(1, 5)));
	assert.ok(matchesDate(r, d(12, 20)));
	assert.ok(!matchesDate(r, d(2, 5)));
});

test("özel gün eşleşmesi", () => {
	assert.equal(pickEvents([{ date: "09-12", effect: "fireworks" }], d(9, 12)).length, 1);
	assert.equal(pickEvents([{ date: "09-12", effect: "fireworks" }], d(9, 13)).length, 0);
});

test("gece saatleri (orijinal: >=18 veya <=6)", () => {
	assert.ok(isNightByHours(18) && isNightByHours(6) && isNightByHours(0));
	assert.ok(!isNightByHours(7) && !isNightByHours(12) && !isNightByHours(17));
});

test("saat dilimi dönüşümü", () => {
	const p = getParts(new Date("2026-12-08T22:30:00Z"), "Europe/Istanbul");
	assert.deepEqual([p.month, p.day, p.hour], [12, 9, 1]);
});
