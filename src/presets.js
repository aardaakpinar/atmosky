/**
 * Yerel / bölgesel hazır ayarlar (presets).
 * `weather` kuralları sırayla denenir, ilk eşleşen kazanır.
 * `events` kuralları (özel günler) bağımsızdır; eşleşenlerin hepsi çalışır.
 * `months` 1-12 arası ay listesi, `from`/`to` "AA-GG" aralığıdır (yıl sonunu aşabilir).
 */
export const presets = {
	/** Orijinal davranış: kuzey yarımküre, ılıman iklim. */
	"northern-temperate": {
		weather: [
			{ months: [9, 10, 11], effect: "rain", count: 50 },
			{ months: [12, 1, 2], effect: "snow", count: 40 },
			{ months: [3, 4, 5], effect: "rain", count: 20 },
		],
		events: [],
	},
	/** Güney yarımküre: mevsimler 6 ay kaymış. */
	"southern-temperate": {
		weather: [
			{ months: [3, 4, 5], effect: "rain", count: 50 },
			{ months: [6, 7, 8], effect: "snow", count: 40 },
			{ months: [9, 10, 11], effect: "rain", count: 20 },
		],
		events: [],
	},
	/** Akdeniz iklimi: kışın yağmur, kar yok, yaz kuru. */
	mediterranean: {
		weather: [{ months: [10, 11, 12, 1, 2, 3], effect: "rain", count: 35 }],
		events: [],
	},
	/** Tropikal: belirgin yağmur mevsimi, kar yok. */
	tropical: {
		weather: [{ months: [5, 6, 7, 8, 9, 10], effect: "rain", count: 70 }],
		events: [],
	},
	/** Hava efekti yok (sadece gece gökyüzü / özel günler). */
	none: { weather: [], events: [] },
};

/** Kendi preset'ini kaydet: registerPreset("ege", {...}) */
export function registerPreset(name, preset) {
	presets[name] = preset;
}
