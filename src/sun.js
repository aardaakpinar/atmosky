/** Basit gün doğumu/batımı hesabı (NOAA yaklaşımı, ±birkaç dakika doğruluk). */

const rad = Math.PI / 180;

/** UTC saat cinsinden { sunrise, sunset } döner; kutup gecesi/gündüzünde null. */
export function sunTimesUTC(date, lat, lng) {
	const start = Date.UTC(date.getUTCFullYear(), 0, 0);
	const n = Math.floor((date.getTime() - start) / 86400000);
	const lngHour = lng / 15;

	const calc = (rising) => {
		const t = n + ((rising ? 6 : 18) - lngHour) / 24;
		const M = 0.9856 * t - 3.289;
		let L = M + 1.916 * Math.sin(M * rad) + 0.02 * Math.sin(2 * M * rad) + 282.634;
		L = ((L % 360) + 360) % 360;
		let RA = Math.atan(0.91764 * Math.tan(L * rad)) / rad;
		RA = ((RA % 360) + 360) % 360;
		RA += Math.floor(L / 90) * 90 - Math.floor(RA / 90) * 90;
		RA /= 15;
		const sinDec = 0.39782 * Math.sin(L * rad);
		const cosDec = Math.cos(Math.asin(sinDec));
		const cosH = (Math.cos(90.833 * rad) - sinDec * Math.sin(lat * rad)) / (cosDec * Math.cos(lat * rad));
		if (cosH > 1 || cosH < -1) return null;
		const H = (rising ? 360 - Math.acos(cosH) / rad : Math.acos(cosH) / rad) / 15;
		const T = H + RA - 0.06571 * t - 6.622;
		return (((T - lngHour) % 24) + 24) % 24;
	};
	return { sunrise: calc(true), sunset: calc(false) };
}

/** Şu an güneş battıktan sonra / doğmadan önce mi? Kutup durumunda null. */
export function isNightBySun(date, lat, lng) {
	const { sunrise, sunset } = sunTimesUTC(date, lat, lng);
	if (sunrise == null || sunset == null) return null;
	const h = date.getUTCHours() + date.getUTCMinutes() / 60;
	return sunrise < sunset ? h < sunrise || h >= sunset : h >= sunset && h < sunrise;
}
