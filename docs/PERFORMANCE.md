# Performance and verification

The desktop target is a school Chromebook at 1366 × 768 with 4 GB of RAM and a weak integrated GPU. Low caps the exhibit drawing buffer at 85% of its CSS size. During sustained slow frames the renderer can step the resolution down while retaining the same anatomical geometry. Compatibility and reduced motion show static views rendered from that GLB. The existing interactive diagrams retain all missions and lessons.

## Landing redesign measurements

These figures come from the local production build and decoded GLB. Gzip-equivalent sizes gzip files locally and count the HTML raw. Actual transfer depends on CDN encoding and cache.

| Item | Result |
| --- | ---: |
| Initial HTML, application JavaScript and CSS | 80,296 bytes gzip-equivalent |
| Opening static WebP | 12,574 bytes |
| Deferred Three.js exhibit code | 157,900 bytes gzip-equivalent |
| Anatomy exhibit GLB | 1,209,500 bytes raw, 993,905 bytes gzip-equivalent |
| Complete atlas | 12 indexed meshes, 65,527 triangles |
| Opening cutaway | 9 visible meshes, 45,597 triangles |
| Heart close-up | 5 visible meshes, 19,597 triangles |
| Lungs close-up | 5 visible meshes, 18,999 triangles |
| Brain close-up | 3 visible meshes, 23,930 triangles |
| Maximum draw calls from scene structure | 12, including transitions |
| Seven static images | 6,920–22,620 bytes each |

The model stays below the 3 MB download and 75,000 triangle budgets. The deferred shared Three.js chunk exceeds Vite’s default minified warning threshold at about 580 KB and remains approximately 145 KB gzip-equivalent. WebGL uses untextured materials, three directional lights and one hemisphere light. Idle chapters render on demand. Heartbeat and breathing advance only in their close-up chapters while visible.

## Verification status

- Lint, strict type checking, 18 tests, and the production build passed. Tests unwrap the GLB and check the mesh budget, anatomical alignment of the heart, lungs and brain, classroom cutaway bounds, and all seven static assets. Simulation tests still verify a winning strategy for every campaign mission and the existing short heat demo.
- An intermediate real-geometry landing loaded in desktop Chrome using Low. The final cutaway and organ close-ups were checked offline using the stills rendered from the shipping GLB. The native browser session was stopped at the user’s request before the final 1366 × 768 screenshot and browser validation.
- The workspace prevents the Playwright preview server from listening on loopback and denies a separate headless Chromium launch. Live frame pacing, throttled network transfer, long tasks, heap and representative Chromebook GPU performance remain unverified.

## Reproduce

```sh
npm ci
npm run build
node --experimental-strip-types scripts/measure.mjs
npx playwright install chromium
npm run test:browser
```

For a throttled desktop profile, start `npm run preview -- --port 4173`, then run `node scripts/profile.mjs` from another terminal. It profiles 1366 × 768 and 390 × 844 with a 4× CPU slowdown and a 1.5 Mb/s downstream connection with 100 ms latency. Results and screenshots use `test-results/`. Test an actual Chromebook separately for GPU performance.
