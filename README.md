# Atmosky

Lightweight, dependency-free seasonal and night sky effects built with vanilla JavaScript and CSS.

Includes **rain, snow, stars, meteors, and fireworks**. Works with any website or JavaScript framework, with an optional Astro integration.

## Installation

Install from a local `.tgz` package:

```bash
npm pack
npm install ./atmosky-1.0.0.tgz
```

You can also install directly from a GitHub Release:

```bash
npm install https://github.com/aardaakpinar/atmosky/releases/download/v1.0.0/atmosky-1.0.0.tgz
```

For projects without a bundler, use `dist/atmosky.iife.js` directly.

## Usage

**HTML (no build tools required):**

```html
<div
	data-sky='{"preset":"mediterranean","timeZone":"Europe/Istanbul"}'
	style="position:relative;height:60vh"
></div>

<script src="atmosky.iife.js"></script>
```

The IIFE bundle automatically loads the CSS and initializes elements with `data-sky`.

**ES Modules:**

```js
import { createSky } from "atmosky";
import "atmosky/style.css";

const sky = createSky(document.querySelector("#hero"), {
	preset: "tropical",
});

// Update or destroy the effect
sky.update({ night: true });
sky.refresh();
sky.destroy();
```

Also supports CommonJS, React, Vue 3, Svelte, and Astro.

The container should have `position: relative`. For SSR environments, call `createSky` only after the component mounts in the browser.

## Configuration

| Option     | Description                                                                                         |
| ---------- | --------------------------------------------------------------------------------------------------- |
| `preset`   | Regional preset: `northern-temperate`, `southern-temperate`, `mediterranean`, `tropical`, or `none` |
| `weather`  | Custom seasonal weather rules                                                                       |
| `events`   | Custom date-based effects and events                                                                |
| `timeZone` | IANA timezone, e.g. `Europe/Istanbul`                                                               |
| `night`    | Night schedule, automatic sunrise/sunset, or `false`                                                |
| `force`    | Force specific effects for testing                                                                  |

### Custom Presets

Register your own regional configuration:

```js
import { registerPreset, createSky } from "atmosky";

registerPreset("my-region", {
	weather: [
		{ months: [10, 11, 12, 1, 2, 3], effect: "rain", count: 60 },
		{ months: [5, 6, 7, 8], effect: "rain", count: 15 },
	],
	events: [{ date: "12-31", effect: "fireworks" }],
});

createSky(document.querySelector("#hero"), {
	preset: "my-region",
});
```

Weather rules use the first matching rule. All matching event rules are applied.

## Styling

Customize effects using CSS variables:

- `--sfx-rain-color`
- `--sfx-snow-color`
- `--sfx-star-color`
- `--sfx-meteor-color`
- `--sfx-sky-z`
- `--sfx-weather-z`

## API

- `createSky(container, options)` – Create an effect instance.
- `mountAll(selector?)` – Initialize matching elements.
- `registerPreset(name, preset)` – Register a custom preset.
- `presets` – Available presets.
- `effects` – Available effects.
- `sunTimesUTC(date, lat, lng)` – Calculate sunrise and sunset times.

Instance methods:

- `update(options)`
- `refresh()`
- `destroy()`

## Accessibility

- Respects `prefers-reduced-motion` by default.
- Can be overridden with `respectReducedMotion: false`.
- Effects do not block pointer interactions.
- Decorative elements are marked with `aria-hidden`.
- Animations pause when the browser tab is hidden.

## Development

```bash
npm install
npm test
npm run build
npm pack
```

- `src/` – Source files
- `dist/` – Generated bundles
- `integrations/` – Framework integrations
- `examples/` – Demo
- `tests/` – Tests

The build runs automatically when executing `npm pack`.

## License

MIT
