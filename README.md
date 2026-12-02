# Vellox Studio website

Marketing site for Vellox Studio: Next.js 16 (App Router) + Tailwind CSS 4, exported as a static site and served by a Cloudflare Worker (`round-math-59b4`, see `wrangler.jsonc`).

## Develop

This project uses [Bun](https://bun.sh) (`bun.lock` is the lockfile).

```bash
bun install
bun --bun next dev        # http://localhost:3000
```

## Build and check

```bash
bun run build             # static export to out/
bun run verify            # routes, OG tags, canonicals, sitemap, form endpoint
bun run start             # serve out/ locally
bun run lint
bun run typecheck
```

## Deploy (GitHub Actions → Cloudflare Worker)

Every push to `main`, including a merged pull request, deploys the site: `.github/workflows/deploy.yml` typechecks, tests, builds, verifies `out/`, then runs `wrangler deploy` to the Worker `round-math-59b4`, which serves velloxstudio.com. Watch it in the repository's **Actions** tab; to redeploy without a new commit, open **Deploy to Cloudflare** there and press **Run workflow**.

- Repository secrets (Settings → Secrets and variables → Actions): `CLOUDFLARE_API_TOKEN` (Cloudflare token from the "Edit Cloudflare Workers" template) and `CLOUDFLARE_ACCOUNT_ID`.
- Optional repository variable: `NEXT_PUBLIC_FORMSPREE_ID` (see `.env.example`); without it the contact form uses the studio's default form.
- Don't rename the Worker in `wrangler.jsonc`: the velloxstudio.com routes point at it.
- `public/_headers` sets security and cache headers; `public/_redirects` holds path redirects. `worker/index.ts` sends the bare domain and plain http to `https://www`.

## Where things live

- `src/content/` — all copy. `services.ts` drives the service list; `pages/*.ts` hold per-page copy.
- `src/content/projects/*.json` — portfolio projects, one file each, edited through the CMS at `/admin`. Setup and usage: [docs/cms.md](docs/cms.md).
- `src/components/ui/` — UI components adapted from Skiper UI and Vengeance UI (attribution in the footer is a Skiper UI licence condition).
- `scripts/generate-og.mjs` — regenerates the share image and icons from `public/logos/` (`bun run icons`).
