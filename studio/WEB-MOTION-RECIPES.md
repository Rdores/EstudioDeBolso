# Web Motion Recipes for Estúdio de Bolso IA

Curated notes for agents using OpenCode, Qwen, Hydrogen Four and other models. This is a web-adaptation library, not a claim that official HyperFrames blocks are installed.

## Source and boundary
- Official HyperFrames registry: use `hyperframes_catalog`, then `hyperframes_install` and `hyperframes_inspect` in OpenCode. Inspect the actual source before integration.
- Local index: `studio/motion-catalog.json` (12 entries at curation time), read `integration` and `requirements` for each.
- Website: `Rdores/estudio-de-bolso-site` on GitHub Pages. Avoid injecting video-specific GSAP timelines into the website without adapting their lifecycle.
- Mobile-first: lazy-load WebGL, cap pixel ratio, pause when offscreen, respect `prefers-reduced-motion`, test narrow viewports.

## Recipes

### organic-light-leak-web
Inspired by local `organic-light-leak-overlay`. Use absolutely positioned blurred radial gradients, with slow opacity and transform animations. Place behind hero content, pointer-events none. Reduce blur and opacity on small screens. Avoid full-screen expensive compositing layers.

### kinetic-highlight-web
Inspired by `mk-callout-highlight`. Animate a highlight underline, glow and tiny translateY on a few hero keywords. Do not animate every word. Keep text readable without JS and disable motion for reduced-motion preference.

### scroll-reveal-repeat
Use `IntersectionObserver` to toggle `is-visible` on individual cards and headings. On exit, remove the class for replay. Use opacity and transform; never leave content hidden when JS is unavailable. Disable effects for reduced motion.

### interactive-character-threejs
Separate static HTML demo with lazy-loaded Three.js, simple primitives and color selectors. Cap renderer pixel ratio; skip rendering when out of view. Treat as interactive product demonstration, not a HyperFrames render or video export.

## Candidate registry effects to inspect next
- `blur-in`: text reveal
- `bottom-up-letters`: kinetic typography
- `grain-overlay`: subtle texture (avoid expensive noise on mobile)
- `browser-device-stage`: device presentation
- `before-after-wipe`: interactive comparison
- `aurora`: background (benchmark before adopting)

## Verification checklist
1. Run mobile viewport tests at 320, 360, 390 and 430 px widths.
2. Verify no horizontal overflow and no overlapping CTA/phone.
3. Test Android performance and reduced-motion preference.
4. Confirm interactive elements remain keyboard accessible.
5. Do not claim official registry integration until the component is installed and source-verified.

## Maintenance
Update this document when a new effect is **tested**, including source, integration contract, browser performance and fallback. Never auto-install unreviewed registry items.
