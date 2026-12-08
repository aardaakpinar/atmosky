export type EffectName = "rain" | "snow" | "stars" | "meteors" | "fireworks" | (string & {});

export interface DateRule {
	/** 1-12 */
	months?: number[];
	/** "AA-GG", örn. "09-12" */
	date?: string;
	/** "AA-GG" aralığı; yıl sonunu aşabilir ("12-15" → "01-10") */
	from?: string;
	to?: string;
}
export interface WeatherRule extends DateRule {
	effect: "rain" | "snow";
	count?: number;
	speed?: number;
}
export interface EventRule extends DateRule {
	effect: EffectName;
	interval?: number;
	colors?: string[];
	/** true ise o gün hava efekti (yağmur/kar) çalışmaz */
	exclusive?: boolean;
}
export interface Preset {
	weather: WeatherRule[];
	events: EventRule[];
}
export interface NightOptions {
	from?: number;
	to?: number;
	stars?: number;
	meteorChance?: number;
	meteorEvery?: number;
}
export interface SkyOptions {
	preset?: string;
	weather?: WeatherRule[];
	events?: EventRule[];
	night?: NightOptions | "auto" | false;
	timeZone?: string;
	latitude?: number;
	longitude?: number;
	force?: { weather?: "rain" | "snow"; night?: boolean; event?: EffectName };
	respectReducedMotion?: boolean;
	date?: Date;
}
export interface SkyInstance {
	refresh(): void;
	update(options: SkyOptions): void;
	destroy(): void;
}
export function createSky(container: HTMLElement, options?: SkyOptions): SkyInstance;
export function mountAll(selector?: string): SkyInstance[];
export const presets: Record<string, Preset>;
export function registerPreset(name: string, preset: Preset): void;
export function sunTimesUTC(date: Date, lat: number, lng: number): { sunrise: number | null; sunset: number | null };
export const effects: Record<string, { layer: "weather" | "sky"; run: (...args: any[]) => () => void }>;
export as namespace SkyRain;
