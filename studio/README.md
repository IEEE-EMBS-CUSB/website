# IEEE EMBS CUSB — Sanity Studio

Standalone Sanity Studio workspace deployed to Sanity's free hosted `*.sanity.studio` domain. Keeping Studio isolated inside `studio/` keeps the public Next.js website bundle lean and preserves its strict Content-Security-Policy headers.

## 1. First-Time Sanity Project Setup (Free Tier)

1. Sign in at [sanity.io/manage](https://www.sanity.io/manage) and create a new project (e.g. `IEEE EMBS Cairo University`) on the **Free** plan with dataset `production` (public).
2. Under **API → CORS origins**, add:
   - `http://localhost:3333` (local Studio, **Allow credentials** checked)
   - `https://<your-hostname>.sanity.studio` (hosted Studio, **Allow credentials** checked)
   - `https://embs.ieeecusb.org` (public website, credentials unchecked)
3. Copy `.env.example` to `.env`:
   ```bash
   cp studio/.env.example studio/.env
   ```
   Fill in `SANITY_STUDIO_PROJECT_ID`, `SANITY_STUDIO_DATASET=production`, and your chosen `SANITY_STUDIO_HOSTNAME` (e.g. `embs-cusb` → `https://embs-cusb.sanity.studio`).

## 2. Run Studio Locally

```bash
pnpm --dir studio install
pnpm --dir studio dev
```

Studio opens at `http://localhost:3333`.

## 3. Seed Initial Chapter Content (Idempotent)

Validate the seed payload and every local image in `public/` without credentials:

```bash
pnpm --dir studio seed -- --dry-run
```

To populate (or re-seed) your Sanity dataset after running `pnpm --dir studio exec sanity login`:

```bash
pnpm --dir studio exec sanity exec scripts/seed.ts --with-user-token
```

Alternatively, for headless CI, set `SANITY_API_WRITE_TOKEN` in `studio/.env` and run `pnpm --dir studio seed`. Re-running is safe — it reuses existing image assets by filename and upserts every document by deterministic `_id`.

## 4. Deploy to `https://embs-cusb.sanity.studio`

```bash
pnpm --dir studio deploy
```

Sanity CLI builds the Studio and deploys it free to `https://embs-cusb.sanity.studio`. Invite chapter editors in **sanity.io/manage → Members** (up to 20 seats on Free: `Administrator` for leads, `Editor` for Marketing/PR).

## 5. On-Demand Cache Revalidation Webhook (Uses 1 of 2 Free Webhooks)

To refresh the public Next.js site seconds after publishing in Studio:

1. Generate a random secret (`openssl rand -hex 32`) and set it as `SANITY_REVALIDATE_SECRET` in your Next.js hosting environment (and `.env.local` if testing locally).
2. In **sanity.io/manage → API → Webhooks**, create one webhook:
   - **URL**: `https://embs.ieeecusb.org/api/revalidate`
   - **Dataset**: `production`
   - **Trigger on**: `Create`, `Update`, `Delete`
   - **Projection**: `{ _id, _type, "slug": slug.current }`
   - **Secret**: the exact `SANITY_REVALIDATE_SECRET` value

## Free Tier Guardrails

- **Public datasets only**: never store private member PII or contact form submissions in Sanity. Visitor contact messages go directly to `EMBS-PLATFORM`.
- **Singletons locked**: Desk Structure hides duplicate/delete/create actions on all 7 singletons (`siteSettings`, `homePage`, `aboutPage`, `committeesPage`, `eventsPage`, `activitiesPage`, `contactPage`).
- **3-day history retention**: monthly automated backups are configured in [`.github/workflows/sanity-backup.yml`](../.github/workflows/sanity-backup.yml). Add a read-only **Viewer** token from **sanity.io/manage → API → Tokens** as the `SANITY_BACKUP_TOKEN` GitHub repository secret to activate it, or run `pnpm --dir studio exec sanity dataset export production backup.tar.gz` manually before major season rollovers.
