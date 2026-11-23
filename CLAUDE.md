# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio site for Alejandro Albert Gramaje, built with [Astro](https://astro.build) (no UI framework — plain `.astro` components). Bilingual (Spanish/English), statically generated.

## Commands

```sh
npm install         # install dependencies
npm run dev          # dev server at localhost:4321
npm run build        # production build to ./dist/
npm run preview      # preview the production build locally
npm run astro check  # type-check .astro files (run after schema/content changes)
```

There is no test suite and no lint script configured.

## Architecture

### Bilingual routing is duplicated pages, not dynamic `[lang]` routes

Spanish is the default locale and lives unprefixed at the root; English lives under `/en/`. Each page exists as **two separate files** that must be kept in sync by hand:

| Spanish (default)          | English                        |
|-----------------------------|---------------------------------|
| `src/pages/index.astro`     | `src/pages/en/index.astro`      |
| `src/pages/sobre-mi.astro`  | `src/pages/en/about.astro`      |
| `src/pages/experiencia.astro` | `src/pages/en/experience.astro` |
| `src/pages/proyectos/index.astro` | `src/pages/en/projects/index.astro` |
| `src/pages/contacto.astro`  | `src/pages/en/contact.astro`    |

When adding/renaming a route, update the ES↔EN path map in `src/i18n/utils.ts` (`routes` / `routesReverse`) — this drives the language-switcher link (`getAlternateLangUrl`) in `src/components/Header.astro`. Astro's `i18n` config in `astro.config.mjs` only affects locale metadata/sitemap, not routing — actual routes come from the file tree.

Translation strings live in `src/i18n/ui.ts` as a flat `es`/`en` key map; `useTranslations(lang)` in `src/i18n/utils.ts` returns a `t(key)` lookup. EN pages call `useTranslations('en')` directly rather than deriving `lang` from the URL.

### Content collection: `proyectos`

Defined in **`src/content.config.ts`** (Astro 5 `glob()` loader, source of truth) — reads Markdown files from `src/content/proyectos/`. Schema fields: `title`, `description`, `description_en` (optional), `stack` (string array), `github` (url), `demo` (optional url), `featured` (bool), `order` (number, controls display order).

The Spanish projects page (`src/pages/proyectos/index.astro`) renders `description`; the English one (`src/pages/en/projects/index.astro`) renders `description_en` falling back to `description`. When adding a project `.md` file, filling in `description_en` is optional but recommended for full translation coverage.

`src/content/config.ts` is a **stale duplicate** from the old Astro content-collections API (`type: 'content'`, no `description_en`, no loader) — it is not the active config and can be ignored or removed; don't edit it expecting it to take effect.

### Layout and styling

`src/layouts/BaseLayout.astro` is the single shared shell (head/meta/OG tags + `Header`) — every page wraps its content in it. There's no design-system component library; each page/component defines its own `<style>` block using CSS custom properties declared in `src/styles/global.css` (`--bg`, `--text`, `--text-muted`, `--font-sans`, `--font-mono`, `--max-w`, `--px`). Reuse these tokens rather than hardcoding colors/fonts.

### Other notes

- `src/consts.ts` still has generic starter values (`SITE_TITLE`, `SITE_DESCRIPTION`) unrelated to the actual site copy, which lives in `src/i18n/ui.ts` per-page instead.
- `astro.config.mjs` has a placeholder `site: 'https://example.com'` that needs updating once a real deploy URL exists (affects sitemap/RSS canonical URLs).
- `src/pages/rss.xml.js` and the `SITE_TITLE`/`SITE_DESCRIPTION` consts are leftovers from the Astro blog starter this project was scaffolded from; there's no blog content collection in current use.
