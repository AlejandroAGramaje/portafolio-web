---
title: "Web portfolio"
description: "How this portfolio was built: a bilingual static website made with Astro, and its move from my own server to GitHub Pages."
order: 1
---

This portfolio is also a project in its own right.

## What it is

A bilingual (Spanish and English) static website built with Astro, with no UI framework:
just `.astro` components, the content in Markdown and the interface text in a single
translations file.

## How it is published

Every change reaches `main` through a pull request, using Conventional Commits.
GitHub Actions builds the site and semantic-release decides, from the commit messages,
whether there is a new version. If there is, it creates the tag and the release, and
publishes the site to GitHub Pages on a custom domain.

## How it started

The first version was served from a home server: a Docker image with Nginx that GitHub
Actions deployed over Tailscale. It worked, but keeping the server, the image and the Nginx
configuration up to date was a lot of work for a static website, so the site moved to
GitHub Pages. That infrastructure is still in the repository history.
