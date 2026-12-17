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
| `src/pages/proyectos/index.astro` | `src/pages/en/projects/index.astro` | `views/ProjectsView.astro` |
| `src/pages/proyectos/[...slug].astro` | `src/pages/en/projects/[...slug].astro` | `ProjectArticle.astro` |
| `src/pages/404.astro` | — | single bilingual page |

- `trailingSlash: 'always'` in `astro.config.mjs`: every internal link ends in `/` (the build emits `route/index.html` and GitHub Pages redirects `/route` → `/route/`).
- The language switcher in `src/components/Header.astro` uses `getAlternateLangUrl` from `src/i18n/utils.ts`: exact match on the `routes` ES→EN map (keys **with** trailing slash; `routesReverse` is derived from it), then a **prefix rule** for slug routes (`/proyectos/<slug>/` ↔ `/en/projects/<slug>/`, same slug in both languages), otherwise the other language's home. When adding/renaming a page, add it to `routes`. If an article exists in only one language, the switcher leads to the 404.
- Astro's `i18n` config only affects locale metadata/sitemap, not routing.

### Text: UI strings vs. content

- **UI strings** live in `src/i18n/ui.ts` as a flat `es`/`en` key map, read with `t()` from `useTranslations(lang)`. Key convention: `<page>.<element>[.<detail>]`, e.g. `<page>.meta.title` / `.meta.description` (BaseLayout `<title>` / description), `<page>.title` (single-tone h1), `<page>.title.solid` / `.title.outline` (two-tone h1). Every key goes in **both** `es` and `en` (`t()` only accepts keys from `es`). No hand-written UI text in pages/components.
- **Content** (bio, stack, experience, contact data, home snippet) lives in `src/data/*.ts`. A field is either a plain `string` (same in both languages) or `{ es, en }` (type `Texto`); read it with `pick(value, lang)` from `src/i18n/utils.ts`.
- Decisions already taken: one shared tech stack for both languages; h1 in the page's language; official university name in both languages.

### Content collections (`src/content.config.ts`, Astro 5 `glob()` loaders)

- **`proyectos`** — `src/content/proyectos/*.{md,mdx}`, frontmatter only (feeds the project cards). Fields: `title`, `description`, `description_en?` (EN falls back to `description`), `stack`, `github` (url), `demo?` (url), `order` (default 99; also the number shown on the card), `draft` (default false; drafts appear in `npm run dev` only, never in the build). The placeholder projects (`hola.md`, `me_encanta.md`, `que_tal.md`) are kept on purpose as `draft: true`: they are test data for the stack filter and the pagination of the projects list in dev.
- **`articulos`** — `src/content/articulos/{es,en}/<project>/*.md` with `title`, `description`, `order`. `index.md` is the project summary at `/proyectos/<project>/`; other files are sub-articles at `/proyectos/<project>/<file>/`. The Markdown body **is rendered**: the `[...slug].astro` templates only run `getStaticPaths` and hand the entry to `ProjectArticle`. A project card shows the "learn more" link only if `articulos/<lang>/<project>/index.md` exists.
- `src/lib/content.ts` holds the shared read helpers (`getProyectos` with draft filter and ordering, `getArticulos(lang)`, `slugDe`, `descripcion`, `getProyectosConDetalle`, `rutaProyectos`). Use them instead of calling `getCollection` in pages.

### Components and layout

- `src/layouts/BaseLayout.astro` is the single shell (head, meta/OG, `Header`). Props `title` and `description` are **required**; `noindex` is optional (used by `404.astro`). `<html lang>` and `og:locale` are derived from the URL.
- `src/components/`: `Header` (nav, language switcher, résumé button hidden while `cv` is `null` in `src/data/contact.ts`, until a reviewed PDF exists), `TaglineHeader` (two-tone title + pink accent + right-aligned multi-line tagline + rule, used by experience, about, projects and contact), `SectionTitle` (section `h2` as a filled black label, used by experience and about), `ProjectCard` (one row of the projects list: outlined number, title, two-line description, stack and stacked actions), `ProjectArticle` (article page, with its own smaller header), `views/` (one view per bilingual page).
- The projects list (`ProjectsView`) filters by technology and paginates client-side (script at the end of the view); without JS every project is shown.
- The contact form has no backend: its script builds a `mailto:` with subject and body (`ContactView`).
- `src/pages/404.astro` is one bilingual page (shows ES and EN at once), emitted as `dist/404.html` (the page GitHub Pages serves for unknown routes), with `noindex`.

### Styling

There's no design-system library; each page/component has its own scoped `<style>` using the tokens in `src/styles/global.css`: colors (`--bg`, `--text`, `--text-muted`, `--surface`, `--deco-pink`, `--deco-slate`), fonts (`--font-sans`, `--font-mono`), layout (`--max-w`, `--px`) and vertical spacing that scales with the viewport height (`--header-h`, `--page-top`, `--section-y`, `--page-bottom`, `--gap-lg`, `--gap-xl`; fixed values at ≤900px). Reuse them rather than hardcoding colors/fonts/spacing. Breakpoints are written by hand, always `max-width`: `900px` (tablet) and `600px` (mobile); the desktop design is whatever sits outside any `@media`. Rendered Markdown can't receive scoped styles, so article body styles live in `src/styles/prose.css` (unscoped, everything under `.article`, imported by `ProjectArticle`).

## Deployment & CI/CD

The site is published on **GitHub Pages** at `https://alejandroagramaje.me` (custom domain, served at the root: no Astro `base`). The domain is set in the repo's Settings → Pages, not with a `CNAME` file (ignored when deploying from Actions). Migration plan and open items: `docs/PLAN.md` and `docs/AUDITORIA-INFRA.md` (Spanish) — tick items there when completing them.

The previous home-server setup (`Dockerfile`, `.dockerignore`, `nginx/`, `infra/`, `deploy.yml`) is **no longer used by CI** and stays only until the server is retired. Don't extend it.

### Workflows (`.github/workflows/`)

`build.yml` ("CI/CD") runs on PRs and pushes to `main`, chained in one workflow because tags created with `GITHUB_TOKEN` don't trigger other workflows:

1. `build` (PR + main): `npm ci` → `npm run build`; on main it also uploads `dist/` as the Pages artifact.
2. `release` (main only): semantic-release (`.releaserc.json`: commit-analyzer, release-notes-generator, npm with `npmPublish: false`, git, github). Writes the version to `package.json`/`package-lock.json`, pushes it to `main` as `chore(release): X.Y.Z [skip ci]`, then creates tag `vX.Y.Z` on that commit + GitHub Release. Never bump `version` by hand; `git pull` after each release. The job finds the tag through the parent of the release commit, so re-runs still publish.
3. `deploy` (only if a version was released): publishes that artifact with `actions/deploy-pages` (environment `github-pages`, `pages: write` + `id-token: write`, no secrets).

Rollback: `git revert` the merge with a `fix:` commit. `deploy.yml` is manual only and targets the old server.

### Commits and branching

Trunk-Based Development: `main` is the only long-lived branch; short-lived branches merged via PR. Conventional Commits are mandatory because they drive releases: `fix:` → patch, `feat:` → minor, `feat!:`/`BREAKING CHANGE` → major — each of these releases **and deploys**. `chore:`, `docs:`, `ci:`, `refactor:`, `style:` and `test:` do not release.

### Never commit server details

The repo is public. Never write IPs, hostnames, tailnet names, server users, server paths, SSH ports, emails or secret values into any file (including YAML comments and docs). Server data lives only in GitHub Actions secrets; in docs use placeholders like `<servidor>`, `<usuario-deploy>`, `<tag-ci>`. (The public contact email in `src/data/contact.ts` is intentional — it is shown on the site.)

## Other notes

- `public/favicon.svg` / `favicon.ico` are still the default Astro icons.
- No images are processed (no `astro:assets`), so `sharp` is not a direct dependency.
- Pending frontend work and its status: `docs/AUDITORIA-FRONTEND.md`.
