# Motion catalog

The motion catalog is the structured index for reusable HyperFrames effects.

- `motion-catalog.json` is the source of truth for effect metadata.
- `motion-catalog.js` exposes lookup, text search, filters and validation.
- Every entry has a stable ID, source path, kind, category, tags, intended use and integration notes.
- Parameters are documented from the source composition. An empty parameter list means the source does not currently expose documented controls.

## API

```js
import { getMotionEffect, searchMotionEffects, validateMotionCatalog } from "./motion-catalog.js";

getMotionEffect("camera-shake");
searchMotionEffects("flash", { category: "transitions" });
validateMotionCatalog();
```

## Current categories

- Transitions: cinematic zoom, editorial flash, glitch, flash through white
- Overlays: organic light leak
- Typography and captions: MK callout, neon captions, particle captions
- Camera: camera shake, YouTube camera move
- Data visualization: data chart
- Texture: film grain

The catalog describes the current files; it does not claim that every effect has been visually validated or is automatically parameterized by the Studio yet. Some entries are standalone demo compositions, while others are reusable snippets/components. Check each entry's `integration` and `requirements` before using it in a production timeline.

## Tests

Run `npm run test:catalog` for catalog-specific tests or `npm test` for the complete Node test suite.
