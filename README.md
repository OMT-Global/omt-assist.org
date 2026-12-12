# omt-assist.org

Public landing page and machine-readable description of OMT Assist, a private family assistant. Everything in this repository and static export is public. Never add family records, agent credentials, internal endpoints or private instructions.

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Lucide React icons
- Vitest + Testing Library

## Project structure

- `content/` holds source-of-truth content in Markdown + JSON.
- `app/` contains server-rendered pages.
- `components/` contains reusable UI blocks.
- `lib/` contains loader and contract logic.
- `public/` contains generated machine-readable outputs:
  - `profile.json`
  - `projects.json`
  - `resume.json`
  - `agent-profile.json`
  - `sitemap.xml`
  - `robots.txt`
  - `.well-known/security.txt`

## Scripts

- `npm run sync:data` - generate public JSON and metadata from `content/`.
- `npm run dev` - local Next.js dev server.
- `npm run build` - static export for Cloudflare Pages.
- `npm run test` - run Vitest suite.
- `npm run lint` - run ESLint.
- `npm run typecheck` - run TypeScript check.

## Running locally

```bash
npm ci
npm run sync:data
npm run dev
```

## Public contracts

The only public HTML page in the sitemap is the homepage. The JSON files remain available at their original URLs. `agent-profile.json` and `profile.json` are identical and state that there are no public actions. The legacy résumé document retains the original keys with empty history and skills. Authorization belongs in the separate service handling an action.

Edit the source JSON in `content/` and metadata in `scripts/sync-public-data.mjs`, then run `npm run sync:data` and commit the matching files in `public/`. Run `npm run ci` before submitting changes. The build downloads Google Fonts and verifies the static export with `scripts/check-site.mjs`.

## Cloudflare Pages

GitHub Actions publishes the checked `out/` directory from the production branch `main` to the Pages project `omt-assist-org`. Keep Cloudflare DNS authoritative for both the root and www hostnames. The zone redirects www to the root over HTTPS with status 308, preserving the path and query. This rule is managed in Cloudflare, outside the static export.

Required repository secrets:
- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Expected Pages project name in workflow:
- `omt-assist-org` by default (can be overridden via GitHub Actions variable `CLOUDFLARE_PAGES_PROJECT`).

Set `CLOUDFLARE_PAGES_PROJECT` in GitHub Actions variables to override the project name.

### Provisioning the Cloudflare deploy token (scripted)

If you have a Cloudflare token that can manage API tokens, you can provision a least-privilege Pages deploy token and wire it into GitHub:

1. Copy `.env.example` to `.env` and fill:
   - `CLOUDFLARE_TOKEN_MGMT_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
2. Ensure GitHub CLI is authenticated:
   - `gh auth login`
3. Run:
   - `node scripts/provision-cloudflare-pages-token.mjs`

This script:
- Creates a deploy token with `Cloudflare Pages:Edit` permissions scoped to your account.
- Sets GitHub Actions secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`
- Sets GitHub Actions variable: `CLOUDFLARE_PAGES_PROJECT`

## Verification and maintenance

- Run `npm run check:live` after deployment. It checks the production homepage, www redirect, JSON contracts, sitemap, robots and security contact. The live check expects the current source version to have shipped.
- Review the private reporting link and confirm GitHub private vulnerability reporting is enabled before renewing `security.txt`. Set the expiry less than one year ahead. The checker warns by failing within 30 days of expiry. Keep a separate calendar reminder since GitHub may disable schedules on inactive public repositories.
- Check the homepage at 390, 768 and 1280 px with reduced motion on and off. The illustration should stay horizontally centered on phones and tablets and vertically centered on desktop.
- Review dependency and GitHub Action updates monthly. Check release notes, run `npm ci` and `npm run ci`, and inspect the deployed site after changes.
- See [domain maintenance](docs/domain-maintenance.md) for provider checks and rollback procedures.
