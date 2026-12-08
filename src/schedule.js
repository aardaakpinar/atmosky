/** Saat dilimine duyarlı tarih/saat ve kural eşleştirme yardımcıları. */

export function getParts(date = new Date(), timeZone) {
	if (!timeZone) {
		return {
			month: date.getMonth() + 1,
			day: date.getDate(),
			hour: date.getHours(),
			minute: date.getMinutes(),
		};
	}
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		hourCycle: "h23",
	}).formatToParts(date);
	const get = (t) => Number(parts.find((p) => p.type === t)?.value);
	return { month: get("month"), day: get("day"), hour: get("hour") % 24, minute: get("minute") };
}

const md = (s) => {
	const [m, d] = String(s).split("-").map(Number);
	return m * 100 + d;
};

/** Bir kural verilen ay/gün ile eşleşiyor mu? */
export function matchesDate(rule, { month, day }) {
	if (rule.months && !rule.months.includes(month)) return false;
	if (rule.date && md(rule.date) !== month * 100 + day) return false;
	if (rule.from && rule.to) {
		const cur = month * 100 + day;
		const a = md(rule.from);
		const b = md(rule.to);
		return a <= b ? cur >= a && cur <= b : cur >= a || cur <= b; // yıl sonunu aşan aralık
	}
	return true;
}

export function pickWeather(rules = [], parts) {
	return rules.find((r) => matchesDate(r, parts)) ?? null;
}

export function pickEvents(rules = [], parts) {
	return rules.filter((r) => matchesDate(r, parts));
}

/** Saat tabanlı gece: from..to (gece yarısını aşabilir). */
export function isNightByHours(hour, { from = 18, to = 7 } = {}) {
	return from > to ? hour >= from || hour < to : hour >= from && hour < to;
}
