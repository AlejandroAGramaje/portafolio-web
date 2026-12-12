# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio site for Alejandro Albert Gramaje, built with [Astro](https://astro.build) (no UI framework — plain `.astro` components). Bilingual (Spanish/English), statically generated.

## Commands

```sh
npm install         # install dependencies
npm run dev          # dev server at localhost:4321
npm run build        # production build to ./dist/ (the only verification step)
npm run preview      # preview the production build locally
```

There is no test suite, no linter and no type-check script (`astro check` was dropped). For refactors, compare `dist/` before and after the change.

## Architecture

### Bilingual routing: thin ES/EN pages over shared views

Spanish is the default locale and lives unprefixed at the root; English lives under `/en/`. Routes come from the file tree (no dynamic `[lang]` routes), but most pages are **thin wrappers** that only render a shared view with a `lang` prop — the markup, styles and logic live once in `src/components/views/*View.astro`:

| Spanish (default) | English | Renders |
| --- | --- | --- |
| `src/pages/index.astro` | `src/pages/en/index.astro` | `views/HomeView.astro` |
| `src/pages/sobre-mi.astro` | `src/pages/en/about.astro` | `views/AboutView.astro` |
| `src/pages/experiencia.astro` | `src/pages/en/experience.astro` | `views/ExperienceView.astro` |
| `src/pages/contacto.astro` | `src/pages/en/contact.astro` | `views/ContactView.astro` |
| `src/pages/proyectos/index.astro` | `src/pages/en/projects/index.astro` | full page (kept in sync by hand) |
| `src/pages/proyectos/[...slug].astro` | `src/pages/en/projects/[...slug].astro` | `ProjectArticle.astro` |
| `src/pages/404.astro` | — | single bilingual page |

- `trailingSlash: 'always'` in `astro.config.mjs`: every internal link ends in `/` (the build emits `route/index.html` and nginx redirects `/route` → `/route/`).
- The language switcher in `src/components/Header.astro` uses `getAlternateLangUrl` from `src/i18n/utils.ts`: exact match on the `routes` ES→EN map (keys **with** trailing slash; `routesReverse` is derived from it), then a **prefix rule** for slug routes (`/proyectos/<slug>/` ↔ `/en/projects/<slug>/`, same slug in both languages), otherwise the other language's home. When adding/renaming a page, add it to `routes`. If an article exists in only one language, the switcher leads to the 404.
- Astro's `i18n` config only affects locale metadata/sitemap, not routing.

### Text: UI strings vs. content

- **UI strings** live in `src/i18n/ui.ts` as a flat `es`/`en` key map, read with `t()` from `useTranslations(lang)`. Key convention: `<page>.<element>[.<detail>]`, e.g. `<page>.meta.title` / `.meta.description` (BaseLayout `<title>` / description), `<page>.title` (single-tone h1), `<page>.title.solid` / `.title.outline` (two-tone h1). Every key goes in **both** `es` and `en` (`t()` only accepts keys from `es`). No hand-written UI text in pages/components.
- **Content** (bio, stack, experience, contact data, home snippet) lives in `src/data/*.ts`. A field is either a plain `string` (same in both languages) or `{ es, en }` (type `Texto`); read it with `pick(value, lang)` from `src/i18n/utils.ts`.
- Decisions already taken: one shared tech stack for both languages; h1 in the page's language; official university name in both languages.

### Content collections (`src/content.config.ts`, Astro 5 `glob()` loaders)

- **`proyectos`** — `src/content/proyectos/*.{md,mdx}`, frontmatter only (feeds the project cards). Fields: `title`, `description`, `description_en?` (EN falls back to `description`), `stack`, `github` (url), `demo?` (url), `featured` (the first featured one by `order` is shown full-width; keep only one), `order` (default 99), `draft` (default false; drafts appear in `npm run dev` only, never in the build). The placeholder projects are kept as `draft: true`.
- **`articulos`** — `src/content/articulos/{es,en}/<project>/*.md` with `title`, `description`, `order`. `index.md` is the project summary at `/proyectos/<project>/`; other files are sub-articles at `/proyectos/<project>/<file>/`. The Markdown body **is rendered**: the `[...slug].astro` templates only run `getStaticPaths` and hand the entry to `ProjectArticle`. A project card shows the "see more" link only if `articulos/<lang>/<project>/index.md` exists.
- `src/lib/content.ts` holds the shared read helpers (`getProyectos` with draft filter and ordering, `getArticulos(lang)`, `slugDe`, `descripcion`, `getProyectosConDetalle`, `rutaProyectos`). Use them instead of calling `getCollection` in pages.

### Components and layout

- `src/layouts/BaseLayout.astro` is the single shell (head, meta/OG, `Header`). Props `title` and `description` are **required**; `noindex` is optional (used by `404.astro`). `<html lang>` and `og:locale` are derived from the URL.
- `src/components/`: `Header` (nav, language switcher, résumé button hidden via `showResume` until a reviewed PDF exists), `PageHeader` (two-tone title + optional subtitle, used by projects), `TaglineHeader` (two-tone title + pink accent + right-aligned multi-line tagline + rule, used by experience and about), `SectionTitle` (section `h2` as a filled black label, used by experience and about), `ProjectCard` (normal and featured variants), `ProjectArticle` (article page), `views/` (one view per bilingual page).
- `src/pages/404.astro` is one bilingual page (shows ES and EN at once), emitted as `dist/404.html` for nginx, with `noindex`.

### Styling

There's no design-system library; each page/component has its own scoped `<style>` using the tokens in `src/styles/global.css` (`--bg`, `--text`, `--text-muted`, `--deco-pink`, `--deco-slate`, `--font-sans`, `--font-mono`, `--max-w`, `--px`). Reuse them rather than hardcoding colors/fonts. Rendered Markdown can't receive scoped styles, so article body styles live in `src/styles/prose.css` (unscoped, everything under `.article`, imported by `ProjectArticle`).

## Deployment & CI/CD

The site ships as a Docker image (nginx serving the static build) and is deployed automatically to a self-hosted server. Phased plan and open decisions live in `docs/PLAN.md` (Spanish) — tick items there when completing them.

### Image and nginx

- `Dockerfile`: single stage `nginx:stable-alpine`. It does **not** build the site — it copies `dist/`, so run `npm run build` before `docker build` (CI does both in the same job). `HEALTHCHECK` uses `wget` (no `curl` on Alpine).
- `.dockerignore` is a whitelist (`*`, `!dist`, `!nginx`): any new file the image needs must be allowed there.
- `nginx/default.conf` replaces only the `server` block in `conf.d/`:
  - `try_files $uri $uri/ =404` (Astro emits `route/index.html`) and `absolute_redirect off` (relative redirects, safe behind a tunnel/proxy).
  - `/_astro/` (hashed assets) cached 1 year `immutable`; everything else `no-cache`.
  - Security headers are repeated in **every** `location` — an `add_header` inside a `location` drops inherited ones.
  - `error_page 404 /404.html` serves `src/pages/404.astro`.

### Workflows (`.github/workflows/`)

`build.yml` ("CI/CD") runs on PRs and pushes to `main`, chained in one workflow because tags created with `GITHUB_TOKEN` don't trigger other workflows:

1. `build` (PR + main): `npm ci` → `npm run build` → `docker build` without push.
2. `release` (main only): semantic-release (`.releaserc.json`: commit-analyzer, release-notes-generator, npm with `npmPublish: false`, git, github). Writes the version to `package.json`/`package-lock.json`, pushes it to `main` as `chore(release): X.Y.Z [skip ci]`, then creates tag `vX.Y.Z` on that commit + GitHub Release. Never bump `version` by hand; `git pull` after each release. The job finds the tag through the parent of the release commit, so re-runs still publish.
3. `image` (only if a version was released): checks out the released tag and pushes to GHCR (**private** package, lowercase name) with tags `X.Y.Z`, `X.Y`, `X`, `latest`.
4. `deploy`: calls reusable `deploy.yml`, which joins the tailnet as an ephemeral node (Tailscale OAuth client), sets up SSH from secrets and runs `docker compose -f infra/compose.yml pull && up -d --wait` against the remote daemon via `DOCKER_HOST=ssh://…`. `TAG` (required by `infra/compose.yml`) is the released version.

Rollback / manual deploy: run `deploy.yml` from the Actions tab (`workflow_dispatch`) with a previous `X.Y.Z`.

### Commits and branching

Trunk-Based Development: `main` is the only long-lived branch; short-lived branches merged via PR. Conventional Commits are mandatory because they drive releases: `fix:` → patch, `feat:` → minor, `feat!:`/`BREAKING CHANGE` → major — each of these releases **and deploys**. `chore:`, `docs:`, `ci:`, `refactor:`, `style:` and `test:` do not release.

### Never commit server details

The repo is public. Never write IPs, hostnames, tailnet names, server users, server paths, SSH ports, emails or secret values into any file (including YAML comments and docs). Server data lives only in GitHub Actions secrets; in docs use placeholders like `<servidor>`, `<usuario-deploy>`, `<tag-ci>`. (The public contact email in `src/data/contact.ts` is intentional — it is shown on the site.)

## Other notes

- `astro.config.mjs` has a placeholder `site: 'https://example.com'` until the domain is decided (affects sitemap/canonical URLs).
- `public/favicon.svg` / `favicon.ico` are still the default Astro icons.
- Pending frontend work and its status: `docs/AUDITORIA-FRONTEND.md`.
