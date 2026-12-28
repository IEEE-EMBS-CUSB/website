# IEEE EMBS CUSB Public Website

Public landing site for IEEE EMBS Cairo University Student Branch. The member/HR portal lives in the sibling repo `EMBS-PLATFORM` and the two are expected to merge later, so this repo deliberately mirrors it.

## Source of truth

- **Shape of the landing page**: `prototypes/home-design-prototype.html` (finalized). Port it section by section; don't redesign.
- **Design language and toolchain**: `EMBS-PLATFORM`. Same Next.js 16 / React 19 / Tailwind v4 / Base UI / Vitest versions, same `globals.css` tokens, same `@/` alias, `cn`, shadcn `base-nova` config, and security headers in `next.config.ts`. Keep these files diffable against the platform. Put website-only tokens in the clearly marked "Public website extensions" blocks in `globals.css`.

## Conventions

- Next.js 16: read `node_modules/next/dist/docs/` before using an API you haven't checked. Use Base UI `render` props / `buttonVariants`, not `asChild`.
- Breakpoint: the prototype switches layouts at 960px. Use the `desktop:` variant (`min-width: 60.0625rem`), not `lg:`.
- Fonts come from `next/font` (self-hosted, CSP-safe): Open Sans (body), Plus Jakarta Sans (headings), IBM Plex Mono, Caveat (`font-hand`, handwritten captions only).
- Respect `prefers-reduced-motion` for every animation, as the prototype does.
- Mobile-first, no horizontal clipping down to 360px.

## Known deviation from the platform

The platform's brand rule says "no CSS gradients" and a solid `#772583` header bar. The finalized prototype uses a frosted white floating header, gradient photo overlays, and gradient edge masks. On this site the prototype wins. Don't carry these patterns back into the portal.

## Verification

Write the failing test first, then pass `pnpm test`, `pnpm lint`, `pnpm typecheck`, and `pnpm build`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
