# HOMEOSTASIS

**The machinery of life.** Explore the body and help it adjust through everyday changes such as a soccer game in the heat, lunch, and a walk in the cold. Designed for seventh-grade students and the Human Body Systems Choice Board.

## Run locally

Use a current Node LTS release, version 22.13 or later.

```sh
npm install
npm run dev
```

| Page | Route |
| --- | --- |
| Cinematic introduction | `/` |
| Anatomy lab | `/explore` |
| Guided tutorial | `/simulate/tutorial` |
| Campaign | `/simulate/campaign` |
| Short teacher demo | `/simulate/demo` |
| Sandbox | `/simulate/sandbox` |
| Body systems encyclopedia | `/learn` |
| Game rules | `/rules` |
| Teacher overview | `/teacher` |
| Scientific references and credits | `/references` |
| Graphics and accessibility | `/settings` |

## Build and verify

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run preview
```

For browser checks, run `npx playwright install chromium` and then `npm run test:browser` after building. To profile with a running preview, run `node scripts/profile.mjs`. These checks use the production bundle.

- [Architecture](docs/ARCHITECTURE.md)
- [Curriculum and assignment map](docs/CURRICULUM.md)
- [Physiology and scoring model](docs/PHYSIOLOGY_MODEL.md)
- [Anatomy asset licenses and credits](docs/ASSET_LICENSES.md)
- [Performance and verification](docs/PERFORMANCE.md)
- [Deployment instructions and status](docs/DEPLOYMENT.md)

HOMEOSTASIS is a simplified educational simulation. It is not a medical diagnostic or treatment tool.
