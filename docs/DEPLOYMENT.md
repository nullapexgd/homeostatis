# Vercel deployment

Run these commands in the project directory on a networked machine. Node 22.13+ or a newer supported LTS release and npm are required. Vercel's Vite preset builds with `npm run build` and serves `dist/`. No environment variables or backend are required. [Vercel Vite documentation](https://vercel.com/docs/frameworks/frontend/vite)

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npx vercel whoami
```

If the CLI reports that you are signed out, run `npx vercel login`. On first deployment, choose the intended Vercel account and create or select a project. Use `homeostasis-sim` if available in that account.

```sh
npx vercel --prod
```

Use the assigned production `vercel.app` domain. Open it in a signed-out browser and open `/teacher`, `/learn/respiratory`, and `/simulate/demo` directly. Refresh each deep link. Test the demo and make sure the production deployment is publicly accessible under that project's access settings. The anatomy asset manifest should return JSON at `/credits/anatomy-assets.json`.

To run the browser suite against the deployment, set `HOMEOSTASIS_TEST_URL` to its real HTTPS origin and run `npm run test:browser`.

## Deployment status

The project has a production build and deployment configuration. Both `vercel whoami` and the production deploy command returned `TypeError: fetch failed` in the restricted workspace. Escalation was automatically rejected because the sandbox approval category is disabled. No deployment or public URL was verified.
