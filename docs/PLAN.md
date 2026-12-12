# Plan de despliegue del portafolio

## Migración a GitHub Pages (en curso)

La web pasa a publicarse en GitHub Pages con el dominio `alejandroagramaje.me`. Las fases 1, 3 y 4 de más abajo describen el servidor casero, que se retira al terminar. Detalle en `docs/AUDITORIA-INFRA.md` (secciones 5 y 6); al usar dominio propio, **no hace falta** renombrar el repo ni usar `base` (5.4).

- [x] Registrar el dominio, verificarlo en GitHub y configurar los DNS (4 registros A y CNAME de `www`).
- [x] Pages con Source "GitHub Actions" y dominio propio.
- [x] `build.yml` publica en Pages (`build` → `release` → `deploy`) y `site` apunta al dominio.
- [ ] Comprobar la web publicada: estilos, menú, selector de idioma, 404 y HTTPS (también en `www`).
- [ ] Marcar *Enforce HTTPS*.
- [ ] Retirar el servidor: checklist 6.3 de la auditoría.
- [ ] Borrar `Dockerfile`, `.dockerignore`, `nginx/`, `infra/` y `deploy.yml`.
- [ ] Actualizar el artículo del proyecto (ES y EN), que aún describe Docker y el servidor.
- [ ] Renovar el dominio antes de que caduque (el primer año es gratis).

## Servidor casero (se retira)

Objetivo: cada versión nueva en `main` construye una imagen Docker (Astro estático servido por nginx), la publica en GHCR y la despliega automáticamente en el servidor de casa, al que GitHub Actions accede vía Tailscale.

```text
push a main ──► build ──► release (semantic-release) ──► ¿versión nueva? ──► image (GHCR) ──► deploy
                                                                                               │
              runner se une al tailnet (nodo efímero) ──► DOCKER_HOST=ssh://<usuario-deploy>@<servidor>
                                                          └─► docker compose -f infra/compose.yml pull && up -d --wait
```

## Forma de trabajo

- **Trunk-Based Development**: una única rama troncal, `main`. Ramas de vida muy corta mergeadas por PR.
- **Conventional Commits** obligatorios: de ellos depende el versionado (fase 2). Cada `feat:`/`fix:` en `main` es una versión nueva y un despliegue; `chore:`/`docs:`/`ci:`/`refactor:` no publican.
- El job `build` del CI es la red de seguridad: si falla, no se crea versión ni imagen.
- Trabajo a medias en `main`: no enlazarlo desde la navegación hasta que esté listo.
- Ningún dato del servidor en el repo (es público): ni IPs, ni nombres de máquina/tailnet, ni usuarios, rutas o puertos SSH. Todo eso va en secrets de GitHub; en la documentación se usan marcadores (`<servidor>`, `<usuario-deploy>`, `<tag-ci>`…).

## Decisiones abiertas

- [x] **Exposición pública**: GitHub Pages con dominio propio.
- [x] **Visibilidad de la imagen en GHCR**: **privada**. El deploy hace `docker login ghcr.io` en el runner con el `GITHUB_TOKEN` del workflow (`packages: read`); el servidor no guarda ningún token.

## Fase 0 — Preparación

- [x] Definir la URL final y actualizar `site` en `astro.config.mjs`.
- [x] Verificar que `npm run build` pasa (lo comprueba el job `build` del CI en cada PR).

## Fase 1 — Dockerizar

- [x] `Dockerfile` de una sola etapa (`nginx:stable-alpine`) que copia `dist/`: el build de Astro lo hace el pipeline en el mismo job, justo antes del `docker build`. En local: `npm run build` antes de `docker build`. `HEALTHCHECK` con `wget`.
- [x] Configuración de nginx (`nginx/default.conf`): gzip, caché larga para `/_astro/*` (assets con hash), `no-cache` para HTML, `error_page 404`, cabeceras de seguridad básicas en cada `location`, `absolute_redirect off`.
- [x] `.dockerignore` en modo lista blanca: ignorar todo salvo `dist` y `nginx`.
- [x] Compose de producción en `infra/compose.yml` (proyecto `portafolio`, servicio `web` con `image:` y `${TAG}` obligatorio, `restart: unless-stopped`; el healthcheck lo aporta la imagen).
- [x] Validar la imagen: el job `build` hace `docker build` sin push en cada PR. En local: `npm run build && docker build -t portafolio .`.

## Fase 2 — CI: versionado (semantic-release) y publicación de la imagen

Versionado automático con semantic-release a partir de Conventional Commits (`fix:` → patch, `feat:` → minor, `feat!:`/`BREAKING CHANGE` → major; `chore:`/`docs:`/`ci:`/`refactor:` no generan versión ni despliegue).

```text
PR:          build ──► (fin)
push a main: build ──► release ──► ¿versión nueva? ──► image ──► deploy
```

- [x] Job `build` (PR y main): npm ci → npm run build → docker build sin push (valida Dockerfile y nginx).
- [x] Job `release` (solo main, needs build): semantic-release crea tag `vX.Y.Z` y GitHub Release; expone `published` y `version` como outputs (busca el tag `v*` del commit de release, hijo del commit del evento). Permiso `contents: write`. Checkout con historial completo.
- [x] Config de semantic-release (`.releaserc.json`): rama `main`, plugins `commit-analyzer`, `release-notes-generator`, `npm` (sin publicar en npm), `git` (commit de versión en `main`) y `github`.
- [x] Job `image` (needs release, solo si hay versión): build web + build/push a `ghcr.io/<usuario>/portafolio-web` (en minúsculas) con tags `X.Y.Z`, `X.Y`, `X` y `latest`. Permiso `packages: write`, caché `type=gha`.
- [x] `concurrency` en el workflow: en `main` se encola (nunca se cancela una release), en PR se cancela la ejecución anterior.
- [x] Todo encadenado en el mismo workflow: los tags creados con `GITHUB_TOKEN` no disparan otros workflows.
- [x] Tras la primera publicación, comprobar que el paquete en GHCR es privado y que el repo tiene acceso en "Manage Actions access" (revisarlo si se recrea el paquete).

## Fase 3 — Servidor

- [x] Docker Engine + plugin Compose instalados desde el repositorio oficial de apt (no snap).
- [x] Usuario `<usuario-deploy>` dedicado (sin sudo, en el grupo `docker`) con clave SSH dedicada para el despliegue.
- [x] ~~Directorio con el compose de producción en el servidor~~: no hace falta. El compose vive en el repo (`infra/compose.yml`) y se ejecuta desde el runner contra el daemon remoto con `DOCKER_HOST=ssh://`.
- [x] ~~Token de GHCR en el servidor~~: no hace falta. El login se hace en el runner con `GITHUB_TOKEN`.
- [ ] Restricciones en `authorized_keys` de `<usuario-deploy>` (`from=` rango de Tailscale, `no-port-forwarding`, `no-pty`…). Sin `command=` forzado: rompería `docker system dial-stdio`.
- [ ] **Prioritario.** Docker se salta `ufw`: hoy `ports: "8080:80"` deja la web abierta a toda la red de casa, no solo a Tailscale. Propuesta recomendada (rama corta `fix/puerto-solo-local`): publicar en `"127.0.0.1:8080:80"` en `infra/compose.yml` y exponerla en el tailnet con `tailscale serve --bg 8080` en el servidor (HTTPS en `https://<máquina>.<tailnet>.ts.net`; base para un futuro Funnel). Alternativa: enlazar a la IP de Tailscale mediante variable (nunca la IP en el repo).

## Fase 4 — CD vía Tailscale

- [x] En Tailscale: tag `<tag-ci>` para los runners y un OAuth client que genere claves efímeras con ese tag.
- [x] ACL: `<tag-ci>` solo puede llegar al SSH del servidor.
- [x] Secrets en GitHub: credenciales OAuth de Tailscale, clave SSH de despliegue, `known_hosts`, host y usuario.
- [x] Workflow reutilizable `deploy.yml` (solo desde `main`, `concurrency` propia sin cancelación): unirse al tailnet → configurar SSH → `DOCKER_HOST=ssh://…` → login GHCR → `docker compose pull` → `up -d --wait` → `docker image prune -f`.
- [x] Job `deploy` en CI/CD con `needs: [release, image]`; despliega la versión concreta recién publicada (`TAG=X.Y.Z`).
- [x] Comprobación tras desplegar: `up -d --wait` espera a que el healthcheck de la imagen esté sano y falla si no.
- [x] Rollback manual: `workflow_dispatch` de `deploy.yml` indicando una versión `X.Y.Z` anterior.
- [ ] Probar un rollback real con `workflow_dispatch` y documentar el resultado.

## Versión del `package.json` sincronizada con el tag

Objetivo: que `version` en `package.json` y `package-lock.json` coincida con el tag `vX.Y.Z` de cada release.

- [x] Enfoque: **commit de vuelta a `main`** con `@semantic-release/npm` (`npmPublish: false`) + `@semantic-release/git` (assets `package.json`, `package-lock.json`; mensaje `chore(release): X.Y.Z [skip ci]`). Hay que hacer `git pull` tras cada release.
- [x] Detección de versión del job `release` adaptada: el tag está en el commit de release, no en el del evento. Probado en local, también al re-ejecutar.
- [ ] Comprobar en la primera release real que el commit, el tag y la imagen coinciden y que el commit del bot no lanza otro workflow.
- [ ] Antes de crear el ruleset de `main` (exigir PR y `build`): bloquearía el push del bot. Salida: clave de despliegue (*deploy key*) con escritura, añadida a la *bypass list* y usada solo en el job `release`.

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
- [x] Página 404 propia (`src/pages/404.astro`, servida por `error_page 404` de nginx).
- [ ] Favicons propios, revisar meta/OG con la URL real, sitemap con el `site` definitivo.
- [ ] Opcional: monitorización (p. ej. Uptime Kuma) y notificación de fallos de deploy.
