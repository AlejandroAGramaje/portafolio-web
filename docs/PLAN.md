# Plan de despliegue del portafolio

La web se publica en **GitHub Pages** con el dominio propio `alejandroagramaje.me`, desde **v1.5.0**. Cada versión nueva en `main` (semantic-release) se compila y se publica en Pages desde el mismo workflow. Detalle de la auditoría y del plan de migración en `docs/AUDITORIA-INFRA.md`.

```text
PR:          build ──► (fin)
push a main: build (npm ci → npm run build → artefacto dist/) ──► release (semantic-release) ──► ¿versión nueva? ──► deploy (Pages)
```

## Forma de trabajo

- **Trunk-Based Development**: una única rama troncal, `main`. Ramas de vida muy corta mergeadas por PR.
- **Conventional Commits** obligatorios: de ellos depende el versionado. Cada `feat:`/`fix:` en `main` es una versión nueva y una publicación; `chore:`/`docs:`/`ci:`/`refactor:` no publican.
- El job `build` del CI es la red de seguridad: si falla, no se crea versión ni se publica.
- Trabajo a medias en `main`: no enlazarlo desde la navegación hasta que esté listo.
- El repo es público: nada de secrets, credenciales ni datos personales o de infraestructura que no sean públicos. En la documentación se usan marcadores (`<usuario>`, `<dominio>`…).
- Volver atrás: `git revert` del merge con un commit `fix:`, que crea versión y vuelve a publicar.

## Decisiones tomadas

- [x] **Exposición pública**: GitHub Pages con dominio propio, servido en la raíz (sin `base` en Astro ni renombrar el repo).
- [x] **Publicar solo con versión nueva**: Pages solo se actualiza cuando semantic-release crea una versión.
- [x] **Retirar el servidor casero de este proyecto** (ver "Histórico"). El servidor sigue en uso para otras cosas ajenas a este repo: no se apaga, solo se retira lo que era del portafolio.

## Migración a GitHub Pages

- [x] Registrar el dominio, verificarlo en GitHub y configurar los DNS (4 registros A y CNAME de `www`).
- [x] Pages con Source "GitHub Actions" y dominio propio.
- [x] `build.yml` publica en Pages (`build` → `release` → `deploy`) y `site` apunta al dominio.
- [x] Primera publicación en Pages: **v1.5.0** (run con `build`, `release` y `deploy` en verde).
- [x] *Enforce HTTPS* activado.
- [x] Respuestas HTTP: `200` en la raíz, `301` de `/ruta` a `/ruta/`, `404` en una URL inventada, `www` y `http://` redirigen a `https://<dominio>/`.
- [ ] Comprobar la web a mano en el navegador: estilos, menú, selector de idioma (ES ↔ EN) y la página 404 propia.
- [x] Borrar `Dockerfile`, `.dockerignore`, `nginx/`, `infra/` y `deploy.yml` (rama `chore/retirar-servidor`).
- [ ] Limpieza fuera del repo: checklist 6.3 de la auditoría (secrets, paquete de GHCR, Tailscale y lo del proyecto en el servidor).
- [ ] Actualizar el artículo del proyecto (ES y EN), que aún describe Docker y el servidor.
- [ ] Renovar el dominio antes de que caduque (el primer año es gratis).

## Fase 0 — Preparación

- [x] Definir la URL final y actualizar `site` en `astro.config.mjs`.
- [x] Verificar que `npm run build` pasa (lo comprueba el job `build` del CI en cada PR).

## Versionado y publicación (CI/CD)

Versionado automático con semantic-release a partir de Conventional Commits (`fix:` → patch, `feat:` → minor, `feat!:`/`BREAKING CHANGE` → major).

- [x] Job `build` (PR y main): `npm ci` → `npm run build`; en `main` sube `dist/` como artefacto de Pages.
- [x] Job `release` (solo main, `needs: build`): semantic-release crea el tag `vX.Y.Z` y la GitHub Release; expone `published` y `version`. Permiso `contents: write`, checkout con historial completo.
- [x] Job `deploy` (solo si hay versión): `actions/deploy-pages` con environment `github-pages`, `pages: write` + `id-token: write` (OIDC) y sin secrets.
- [x] `concurrency`: en `main` se encola (nunca se cancela una release), en PR se cancela la ejecución anterior; el despliegue tiene su propio grupo `pages` sin cancelación.
- [x] Todo encadenado en el mismo workflow: los tags creados con `GITHUB_TOKEN` no disparan otros workflows.

## Versión del `package.json` sincronizada con el tag

- [x] Enfoque: **commit de vuelta a `main`** con `@semantic-release/npm` (`npmPublish: false`) + `@semantic-release/git` (assets `package.json`, `package-lock.json`; mensaje `chore(release): X.Y.Z [skip ci]`). Hay que hacer `git pull` tras cada release.
- [x] Detección de versión del job `release`: el tag está en el commit de release, hijo del commit del evento. Probado en local, también al re-ejecutar.
- [x] Comprobado en v1.5.0: el tag `v1.5.0` apunta al commit del bot `chore(release): 1.5.0 [skip ci]`, `package.json` dice `1.5.0` y ese commit no lanzó otro workflow.
- [ ] Antes de crear el ruleset de `main` (exigir PR y `build`): bloquearía el push del bot. Salida: clave de despliegue (*deploy key*) con escritura, añadida a la *bypass list* y usada solo en el job `release`.

## Fase futura — Formulario de contacto

Sin servidor propio, el formulario necesita un servicio externo (opciones en la sección 5.7 de la auditoría).

- [ ] Elegir: servicio de formularios (Formspree, Web3Forms…), función serverless propia (p. ej. Cloudflare Workers + Turnstile) o seguir solo con `mailto:`.
- [ ] Antispam: honeypot y, si es propio, límite de peticiones y Turnstile.
- [ ] Credenciales solo en los secrets del servicio, nunca en el repo.
- [ ] Si es propio: su propio workflow de despliegue y documentarlo en el artículo del proyecto.
- Mientras tanto: el formulario prepara un correo con `mailto:` (sin backend); funciona si el visitante tiene un programa de correo configurado.

## Fase futura — Linter en el CI

- [ ] Elegir herramientas: ESLint + `eslint-plugin-astro`, Prettier y lint de los workflows (`actionlint` o `yamllint`). Sin Docker ya no hace falta `hadolint`.
- [ ] Añadir scripts `lint` al `package.json`.
- [ ] Añadirlo como paso del job `build` (antes del build), para que un fallo de lint bloquee la release.

## Fase futura — 404 en Pages

Pages sirve `dist/404.html` automáticamente para cualquier ruta inexistente (antes lo hacía `error_page 404` de nginx).

- [x] Página 404 propia (`src/pages/404.astro` → `dist/404.html`).
- [ ] Comprobar en el navegador una URL anidada inventada (p. ej. `/en/no-existe/`): estilos, fuentes y enlaces de la 404 deben funcionar desde cualquier profundidad.
- [ ] Actualizar las referencias a nginx que quedan en la documentación del frontend (la corrige otra rama).

## Fase futura — Pulido y monitorización

- [ ] Favicons propios, revisar meta/OG con la URL real, sitemap con el `site` definitivo.
- [ ] Opcional: monitorización externa de disponibilidad (servicio gratuito de *uptime* o un workflow programado con `curl -fsSI https://<dominio>/`), sin depender del servidor.
- [ ] Opcional: notificación de fallos del workflow (los avisos de GitHub Actions por email bastan al principio).

## Histórico: servidor casero (retirado tras v1.4.0)

Hasta **v1.4.0**, cada versión se empaquetaba en una imagen Docker (nginx sirviendo `dist/`), se publicaba en GHCR (privada) y se desplegaba en un servidor casero al que el runner llegaba por Tailscale como nodo efímero, con `DOCKER_HOST=ssh://` y `docker compose up -d --wait`. Desde v1.5.0 se publica en Pages y esa parte se ha borrado del repo.

Todo sigue en el historial: `git show v1.4.0:Dockerfile`, `v1.4.0:nginx/default.conf`, `v1.4.0:infra/compose.yml` y `v1.4.0:.github/workflows/deploy.yml`. Lo que quedó sin hacer entonces (restricciones en `authorized_keys`, puerto publicado en todas las interfaces, rollback sin probar) deja de aplicar a este proyecto. El servidor sigue en uso para otras cosas, fuera de este repo.
