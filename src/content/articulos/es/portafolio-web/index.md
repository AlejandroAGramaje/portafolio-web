---
title: "Portafolio web"
description: "Cómo se ha construido este portafolio: una web estática y bilingüe con Astro y su paso de un servidor propio a GitHub Pages."
order: 1
---

Este portafolio es, a la vez, un proyecto en sí mismo.

## Qué es

Una web estática y bilingüe (español e inglés) hecha con Astro, sin framework de interfaz:
solo componentes `.astro`, el contenido en Markdown y los textos de la interfaz en un único
archivo de traducciones.

## Cómo se publica

Cada cambio entra en `main` mediante una pull request y con Conventional Commits.
GitHub Actions compila la web y semantic-release decide, a partir de los mensajes de commit,
si hay una versión nueva. Si la hay, crea la etiqueta y la release, y publica la web en
GitHub Pages con dominio propio.

## Cómo empezó

La primera versión se servía desde un servidor casero: una imagen de Docker con Nginx que
GitHub Actions desplegaba a través de Tailscale. Funcionaba, pero mantener el servidor, la
imagen y la configuración de Nginx era mucho trabajo para una web estática, así que la web
pasó a GitHub Pages. Aquella infraestructura sigue en el historial del repositorio.
