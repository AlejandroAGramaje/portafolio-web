# Plan de despliegue: portafolio en servidor casero

Objetivo: cada push a `main` construye una imagen Docker (Astro estático servido por nginx) y la despliega automáticamente en el servidor de casa, al que GitHub Actions accede vía Tailscale.

```text
push a main ──► GitHub Actions ──► build imagen ──► push a GHCR
                      │
                      └─► se une al tailnet (nodo efímero) ──► ssh al servidor
                                                                 └─► docker compose pull && up -d
```

## Forma de trabajo

- **Trunk-Based Development**: una única rama troncal, `main`. Commits directos a `main` o, como mucho, ramas de vida muy corta mergeadas por PR.
- **Conventional Commits** obligatorios: de ellos depende el versionado (fase 2). Cada `feat:`/`fix:` en `main` es una versión nueva y un despliegue.
- El job `build` del CI es la red de seguridad: si falla, no se crea versión ni imagen.
- Trabajo a medias en `main`: no enlazarlo desde la navegación hasta que esté listo.

## Decisiones abiertas

- [ ] **Exposición pública**: solo dentro del tailnet, Tailscale Funnel o dominio propio (túnel / reverse proxy). Determina el `site` de `astro.config.mjs`.
- [x] **Visibilidad de la imagen en GHCR**: **privada**. El servidor necesita `docker login ghcr.io` con un token de solo lectura de paquetes.

## Fase 0 — Preparación

- [ ] Definir la URL final y actualizar `site` en `astro.config.mjs`.
- [ ] Verificar que `npm run build` pasa en local.

## Fase 1 — Dockerizar

- [ ] `Dockerfile` de una sola etapa (nginx) que copia `dist/`: el build de Astro lo hace el pipeline en el mismo job, justo antes del `docker build`. En local: `npm run build` antes de `docker build`.
- [ ] Configuración de nginx: gzip, caché larga para `/_astro/*` (assets con hash), sin caché para HTML, página 404, cabeceras de seguridad básicas.
- [ ] `.dockerignore` en modo lista blanca: ignorar todo salvo `dist` y la config de nginx.
- [ ] `compose.yaml` con el servicio web, política de reinicio y healthcheck.
- [ ] Probar en local con `docker compose up --build`.

## Fase 2 — CI: versionado (semantic-release) y publicación de la imagen

Versionado automático con semantic-release a partir de Conventional Commits (`fix:` → patch, `feat:` → minor, `feat!:`/`BREAKING CHANGE` → major; `chore:`/`docs:`/`ci:`… no generan versión ni despliegue).

```text
PR:          build ──► (fin)
push a main: build ──► release ──► ¿versión nueva? ──► image ──► (deploy, fase 4)
```

- [ ] Job `build` (PR y main): npm ci → npm run build → docker build sin push (valida Dockerfile y nginx).
- [ ] Job `release` (solo main, needs build): semantic-release crea tag `vX.Y.Z` y GitHub Release; expone `published` y `version` como outputs. Permiso `contents: write`. Checkout con historial completo.
- [ ] Config de semantic-release: rama `main`, plugins `commit-analyzer`, `release-notes-generator`, `github`. Sin plugin `npm` ni `git` (no se hacen commits de vuelta a `main`).
- [ ] Job `image` (needs release, solo si hay versión): build web + build/push a `ghcr.io/<usuario>/portafolio-web` con tags `X.Y.Z`, `X.Y`, `X` y `latest`. Permiso `packages: write`, caché `type=gha`.
- [ ] `concurrency` en el workflow para que no se solapen releases.
- [ ] Todo en el mismo workflow: los tags creados con `GITHUB_TOKEN` no disparan otros workflows.
- [ ] Tras la primera publicación, comprobar que el paquete en GHCR es privado.

## Fase 3 — Servidor

- [ ] Docker + Docker Compose plugin instalados.
- [ ] Usuario `<usuario-deploy>` con acceso a Docker y clave SSH dedicada para el despliegue.
- [ ] Directorio `<ruta-despliegue>` con el compose de producción (usa `image:` en vez de `build:`).
- [ ] Token de solo lectura de paquetes y `docker login ghcr.io` como `<usuario-deploy>` (vigilar su caducidad).

## Fase 4 — CD vía Tailscale

- [ ] En Tailscale: tag `<tag-ci>` para los runners y un OAuth client que genere claves efímeras con ese tag.
- [ ] ACL: `<tag-ci>` solo puede llegar al SSH del servidor.
- [ ] Secrets en GitHub: credenciales OAuth de Tailscale, clave SSH de despliegue, host y usuario.
- [ ] Job de deploy (depende del build, solo en `main`): unirse al tailnet → ssh → `docker compose pull && docker compose up -d` → limpiar imágenes antiguas.
- [ ] Job `deploy` con `needs: image`; despliega la versión concreta recién publicada.
- [ ] Comprobación tras desplegar y rollback manual fijando una versión `X.Y.Z` anterior.

## Pendiente — Versión del `package.json` sincronizada con el tag

Objetivo: que `version` en `package.json` y `package-lock.json` coincida con el tag `vX.Y.Z` de cada release.

- [ ] Decidir enfoque:
  - **Commit de vuelta a `main`**: añadir `@semantic-release/npm` (con `npmPublish: false`) + `@semantic-release/git` (assets `package.json`, `package-lock.json`; mensaje `chore(release): X.Y.Z [skip ci]`). Revierte la decisión de la fase 2 de no hacer commits de vuelta a `main`.
  - **Solo en el build**: el job `image` ejecuta `npm version <X.Y.Z> --no-git-tag-version` antes de compilar; la imagen lleva la versión correcta pero el repo no se toca.
- [ ] Si se elige commit de vuelta: comprobar que la protección de `main` permite el push del bot, que `[skip ci]` evita el bucle y recordar hacer `git pull` tras cada release (TBD).
- [ ] Revisar que la detección de versión del job `release` (tag en `HEAD`) sigue funcionando.

## Fase futura — Backend propio para el formulario de contacto

Sustituir el formulario sin configurar por un endpoint propio en el servidor, sin servicios de terceros. Requiere que la web sea pública (decisión de exposición pendiente).

- [ ] Servicio pequeño en contenedor (Node/Go/Python) que reciba el `POST` del formulario, valide los campos y notifique (email por SMTP, Telegram, Discord o ntfy).
- [ ] Añadirlo al compose de producción y exponerlo a través de nginx (`location /api/contacto` → `proxy_pass` al contenedor), sin publicar su puerto.
- [ ] Antispam: honeypot, límite de peticiones en nginx (`limit_req`) y, opcionalmente, Cloudflare Turnstile.
- [ ] Credenciales de notificación solo como secrets/variables del servidor, nunca en el repo.
- [ ] Integrarlo en el pipeline (imagen propia en GHCR, mismo versionado y despliegue).
- [ ] Documentarlo en el artículo de infraestructura del proyecto.
- Mientras tanto: el formulario actual no funciona (usa un ID de ejemplo); valorar ocultarlo temporalmente.

## Fase futura — Linter en el CI

- [ ] Elegir herramientas (p. ej. ESLint + `eslint-plugin-astro`, Prettier, `hadolint` para el Dockerfile, lint de YAML del workflow).
- [ ] Añadir scripts `lint` al `package.json`.
- [ ] Añadirlo como paso del job `build` (antes del build), para que un fallo de lint bloquee la release.

## Fase 5 — Exposición y pulido

- [ ] Publicar según la decisión de arriba.
- [ ] Página 404 propia, favicons propios, revisar meta/OG con la URL real, sitemap.
- [ ] Opcional: monitorización (p. ej. Uptime Kuma) y notificación de fallos de deploy.
