# Auditoría de la infraestructura y plan de migración a GitHub Pages

Auditoría de `Dockerfile`, `.dockerignore`, `nginx/default.conf`, `.github/workflows/` (`build.yml`, `deploy.yml`), `.releaserc.json`, `infra/compose.yml`, `package.json`/`package-lock.json`, `docs/PLAN.md` y la sección de despliegue de `CLAUDE.md`. Estado auditado: `main` en **v1.3.1**. Con `gh` se han revisado el historial de ejecuciones, las releases, los tags y la configuración del repo.

**Cambio de rumbo**: el portafolio pasa a publicarse en **GitHub Pages** y se retira el servidor casero (Docker + Tailscale + SSH). El dominio propio se configurará más adelante; mientras tanto se usará la URL de `github.io`. Por eso la auditoría se centra en lo que **se queda** (CI, versionado, dependencias, ajustes de GitHub) y en cómo migrar. Lo que desaparece solo se lista en la sección 3.

> **Actualización (17-12-2026, `main` en v1.5.0).** La migración ya está hecha: la web se publica en Pages desde **v1.5.0**, con dominio propio servido en la raíz (sin renombrar el repo ni usar `base`, así que 5.4 e I1 no aplican). La rama `chore/retirar-servidor` junta las ramas 2 y 3 (borra Docker, nginx, compose y `deploy.yml`, y actualiza la documentación). El servidor casero **no se apaga**: sigue en uso para otras cosas ajenas a este repo; solo se retira lo que era del portafolio (6.3). Las secciones de abajo conservan el análisis original sobre v1.3.1, con notas donde algo ha cambiado.

## Estado

| Paso (sección 6) | Estado | Versión |
|---|---|---|
| P0 — decidir la URL y activar Pages | Hecho: dominio propio `alejandroagramaje.me`, sin renombrar el repo | — |
| 1 — `feat/github-pages` (hecha en `fix/arreglos-infra`) | Hecho: primera publicación en Pages, *Enforce HTTPS* activo | v1.5.0 |
| 2 y 3 — retirar Docker y documentación (juntas en `chore/retirar-servidor`) | En curso | sin versión |
| 4 — `fix/articulo-infraestructura` | Pendiente | parche |
| 5-8 — CI y dependencias | Pendientes | — |
| Limpieza fuera del repo (checklist 6.3) | En curso (el servidor sigue en uso para otras cosas: solo se retira lo del proyecto) | — |

## 1. Resumen

- El CI ya es sólido: un solo workflow, permisos mínimos por job, semantic-release con Conventional Commits y build validado en cada PR. Desde v1.0.3, todos los despliegues han ido bien.
- **Pasar a GitHub Pages elimina la mayor parte del riesgo**:
  - Desaparecen el puerto abierto a la LAN, la clave SSH que equivalía a root en el servidor, el OAuth de Tailscale y el mantenimiento del SO, de Docker y de los logs.
  - A cambio se pierde el control de las cabeceras HTTP. En un portafolio estático eso apenas importa.
- **El punto delicado de la migración es el prefijo `/portafolio-web/`**:
  - El código usa rutas absolutas (`/`, `/en/`, `/proyectos/`…) en el menú, en el selector de idioma, en la 404 y en el favicon.
  - Además, `getLangFromUrl` decide el idioma por el primer segmento de la URL. Con prefijo, todas las páginas EN se detectarían como ES.
  - Recomendación: **renombrar el repo a `<usuario>.github.io`**. Así la web vive en la raíz y no hay que tocar código.
- Lo que sigue pendiente en GitHub no cambia con la migración: `main` sin protección, acciones sin fijar por SHA, Dependabot y secret scanning apagados, vulnerabilidades en `npm audit` (20 a 17-12-2026) y `semantic-release` sin fijar.

## 2. Hallazgos (lo que se queda tras la migración)

Severidad: **alta** = arreglarlo ya; **media** = pronto; **baja** = mejora.

| # | Sev. | Qué pasa | Dónde | Cómo verificarlo |
|---|---|---|---|---|
| I1 | ~~alta~~ no aplica | **No aplica**: dominio propio en la raíz, sin `base` (5.4). Con base en la URL del proyecto (`/portafolio-web/`) se rompen todos los enlaces internos escritos a mano, y `getLangFromUrl` toma `portafolio-web` como primer segmento, así que **las páginas EN se marcarían como ES** (`lang`, menú y selector de idioma) | `src/i18n/utils.ts` (`getLangFromUrl`, `routes`, fallback), `src/components/Header.astro` (menú, logo, `/cv.pdf`), `src/lib/content.ts` (`rutaProyectos`), `src/pages/404.astro`, `src/layouts/BaseLayout.astro` (`/favicon.svg`) | `grep -rnE "href=\"/\|'/(en\|proyectos\|sobre-mi\|experiencia\|contacto)" src` |
| I2 | media | `main` sin protección ni rulesets. Un `git push` directo a `main` publica sin pasar por el `build` del PR. Además, se permiten el force push y borrar la rama | GitHub → Settings → Rules | `gh api repos/{owner}/{repo}/branches/main/protection` → `Branch not protected`; `gh api repos/{owner}/{repo}/rulesets` → `[]` |
| I3 | media | Las acciones se fijan por etiqueta mayor (`@v5`, `@v3`…). Con Pages, el job de despliegue tendrá `pages: write` + `id-token: write`: una acción comprometida podría publicar otra web en tu URL. Es menos grave que con el servidor, pero sigue siendo supply chain | `build.yml` | `gh api repos/{owner}/{repo}/actions/permissions` → `sha_pinning_required: false`, `allowed_actions: all` |
| I4 | media | `npm audit` (17-12-2026, v1.5.0): **20 vulnerabilidades** (2 críticas, 14 altas, 3 moderadas, 1 baja; en v1.3.1 eran 17: 1 crítica en `astro` 5.17.3 y altas en `vite`, `postcss`, `sharp`/libvips…). Casi todas afectan al build o al servidor de desarrollo, no al HTML publicado | `package-lock.json` | `npm audit --omit=dev` |
| I5 | media | `npx --yes semantic-release@24` descarga en cada release la última 24.x y sus plugins **sin lockfile**, y se ejecuta con `contents: write`: no es reproducible | `build.yml` (job `release`) | Log del job `release` (`npm warn deprecated…` en cada ejecución) |
| I6 | media | Alertas de Dependabot, actualizaciones de seguridad y secret scanning/push protection desactivados (gratis en repos públicos). Tampoco hay `.github/dependabot.yml` | GitHub → Settings → Code security | `gh api repos/{owner}/{repo} --jq .security_and_analysis` → todo `disabled` |
| I7 | baja | Se permite el *squash merge* y varios PR tienen títulos no convencionales ("Fix/textos y erratas"). Un squash tomaría el título del PR y **no se publicaría versión**. `deleteBranchOnMerge` está desactivado | GitHub → Settings → General | `gh repo view --json squashMergeAllowed,deleteBranchOnMerge` |
| I8 | ~~baja~~ resuelto | **Resuelto en v1.5.0**: las acciones `docker/*` (runtime Node 20, obsoleto) ya no están en `build.yml`. Queda opcional subir `checkout` y `setup-node` a la v7 (rama 5) | `build.yml` | Anotaciones del run: `Node.js 20 is deprecated…` |
| I9 | baja | Node 22 en el CI y Node 24 en local, sin `.nvmrc` ni `engines` | `build.yml`, `package.json` | `node -v` frente a `node-version: 22` |
| I10 | baja | El log **público** de la ejecución `47157916957` muestra el usuario de despliegue del servidor en claro (era anterior al secret). Pierde importancia al retirar el servidor y borrar ese usuario, pero se puede borrar | GitHub Actions | `gh run view 47157916957 --log-failed` (no lo pegues en ningún sitio) |
| I11 | baja | `actions/checkout` deja el token guardado en `.git/config` en jobs que no hacen push | `build.yml` | Lectura del workflow |
| I12 | ~~info~~ resuelto | **Resuelto y comprobado en v1.5.0**: el tag `v1.5.0` apunta al commit del bot `chore(release): 1.5.0 [skip ci]`, `package.json` dice `1.5.0` y ese commit no lanzó otro workflow. Antes, `version` era `0.0.1` mientras el tag era `v1.3.1`. Ojo con I2: el ruleset bloquearía ese push si no se añade una excepción (ver PLAN.md) | `package.json`, `.releaserc.json`, `build.yml` | `git show vX.Y.Z:package.json` muestra `X.Y.Z` |
| I13 | info | No hay linter en el CI (fase futura en PLAN.md); sin Docker ya no hace falta `hadolint` | — | — |

> Visibilidad del paquete en GHCR: el token de `gh` no tiene `read:packages` y no se ha podido consultar. Una petición anónima de token devuelve `401`, lo que encaja con que sea privado. Da igual: se borra en la limpieza (6.3).

## 3. Qué se retira

No se audita a fondo porque desaparece. Hallazgos que dejan de aplicar al migrar (no hace falta arreglarlos antes):

- **Servidor casero**:
  - El puerto `8080` publicado en todas las interfaces (Docker se salta `ufw`).
  - `authorized_keys` sin restricciones, con un usuario en el grupo `docker` (equivale a root).
  - `sshd`, las actualizaciones del SO y de Docker, la rotación de logs (`json-file` sin límite), la acumulación de imágenes y la caducidad de la clave del nodo en Tailscale.
- **Tailscale**: la ACL del tag del CI, el OAuth client y el tag `<tag-ci>`.
- **Contenedor**: la imagen base sin digest, nginx como root y la falta de `read_only`/`cap_drop`/`no-new-privileges`.
- **Despliegue**: el rollback por `workflow_dispatch` sin probar, la caída si `up -d --wait` falla y la entrada de versión sin validar.
- **Documentación**: el documento de recuperación ante desastre del servidor.
- **Historial**: el nombre de la máquina en un comentario de un commit antiguo deja de ser relevante cuando la máquina no está expuesta para esto.

Lo que **sí** hay que hacer es limpiar a mano lo que queda fuera del repo: checklist en 6.3.

## 4. Lo que ya está bien y se conserva

- `permissions: contents: read` por defecto y ampliación por job; `default_workflow_permissions: read` en el repo.
- Todo encadenado en un solo workflow (los tags creados con `GITHUB_TOKEN` no disparan otros) y `concurrency` sin cancelar en `main`.
- El job `release` detecta la versión buscando el tag `v*` que apunta al commit del evento o al commit `chore(release)` hijo de él (desde v1.5.0 semantic-release hace un commit de versión, así que el tag ya no está en el commit del evento). Como no depende de `HEAD`, "Re-run all jobs" sigue publicando si falla un paso después del tag.
- Build validado en cada PR. Los PR de forks requieren aprobación para quien contribuye por primera vez y no reciben secrets.
- `trailingSlash: 'always'` y `src/pages/404.astro` → `dist/404.html`: encajan tal cual con Pages.

## 5. Casuística: migración a GitHub Pages

### 5.1 Qué se elimina y qué se queda

| Elemento | Decisión |
|---|---|
| `Dockerfile`, `.dockerignore`, `nginx/`, `infra/` | **Se eliminan** |
| `.github/workflows/deploy.yml` | **Se elimina** |
| Jobs `image` y `deploy` de `build.yml` | **Se sustituyen** por un job de despliegue a Pages |
| Jobs `build` y `release`, `.releaserc.json` | **Se quedan** |
| Imagen y paquete en GHCR | Se borran (a mano, 6.3) |
| Secrets `TS_OAUTH_CLIENT_ID`, `TS_OAUTH_SECRET`, `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`, `DEPLOY_HOST`, `DEPLOY_USER` | Se borran: Pages no necesita ningún secret |
| OAuth client y tag `<tag-ci>` en Tailscale | Se borran; la ACL se limpia |
| `<usuario-deploy>` en el servidor y su clave | Se borran |
| Caché `type=gha` de buildx | Se borra (`gh cache delete --all`) |

**¿Conservar Docker/nginx para la preview local?** No. `npm run preview` ya sirve `dist/` igual que lo hará Pages, y en Pages no se pueden replicar las cabeceras ni la caché de nginx. Docker/nginx solo serviría para simular otro servidor, que ya no es el de producción. Mantenerlo supone actualizar una imagen base y una configuración que nadie usa, y además confunde sobre cuál es la configuración real. **Recomendación: borrarlo todo.** El trabajo no se pierde: queda en el historial y en el tag `v1.3.1` (y en el artículo del proyecto, ver 5.8). Si algún día vuelve un backend propio, se recupera con `git show v1.3.1:Dockerfile`.

### 5.2 ¿Se mantiene semantic-release? ¿Publicar solo con versión nueva?

**Sí a las dos cosas.** Pages publica solo cuando semantic-release crea una versión (`fix:`/`feat:`), igual que ahora con el servidor. Motivos:

- Los Conventional Commits siguen teniendo efecto real: `docs:`, `ci:`, `chore:` y `refactor:` no tocan la web publicada.
- Cada publicación corresponde a un tag y a una GitHub Release, así que siempre se sabe qué versión está en línea. La pestaña *Deployments* del environment `github-pages` lo muestra.
- No cambia tu forma de trabajar.

Publicar en cada push a `main` sería más simple (sin depender de outputs), pero desplegaría cambios de documentación y perdería la relación entre versión y web. No compensa.

Volver atrás en Pages: lo más simple en TBD es **un `git revert` del merge con un commit `fix:`**, que genera versión y vuelve a publicar. Opcional: añadir `workflow_dispatch` con una entrada `ref` (por ejemplo `v1.4.0`) que haga checkout de ese tag, compile y publique, sin crear versión.

### 5.3 Cómo queda `build.yml` (descripción, sin el archivo)

- **Disparadores**: `pull_request` y `push` a `main` (como ahora). Opcional: `workflow_dispatch` para republicar o volver atrás (5.2).
- **Permisos del workflow**: `contents: read` por defecto (igual que ahora).
- **`concurrency` del workflow**: la actual (en cola en `main`, se cancela en PR).
- **Job `build`** (PR y `main`): `checkout` → `setup-node` → `npm ci` → `npm run build` → **solo en push a `main`**, `actions/upload-pages-artifact` con `path: dist`. Así se publica exactamente lo que se validó. Desaparecen `setup-buildx` y `build-push`.
- **Job `release`** (solo push a `main`, `needs: build`): sin cambios. Mismos permisos (`contents: write`, `issues: write`, `pull-requests: write`) y mismos outputs `published`/`version`.
- **Job `deploy`** (nuevo, sustituye a `image` y a `deploy`):
  - `needs: [build, release]` e `if: needs.release.outputs.published == 'true'`.
  - `permissions: pages: write` (publicar) e `id-token: write` (OIDC: `deploy-pages` demuestra a GitHub desde qué workflow viene). Nada más.
  - `environment: name: github-pages` y `url:` desde el output `page_url` del paso de despliegue.
  - `concurrency: group: pages, cancel-in-progress: false` (nunca dos publicaciones a la vez ni cortar una a medias).
  - Un solo paso: `actions/deploy-pages` (con `id`, para leer `page_url`).
- **Desaparecen**: `env.IMAGE`, `docker/*` y el `uses: ./.github/workflows/deploy.yml` con `secrets: inherit`.
- **Settings → Pages → Source: "GitHub Actions"**, a activar una vez. GitHub crea el environment `github-pages`, que por defecto solo deja desplegar desde la rama por defecto. Es una protección gratis: compruébala en Settings → Environments.
- Pages en un repo público es gratis. En uno privado requeriría GitHub Pro, así que el repo sigue siendo público.

### 5.4 El prefijo `/portafolio-web/` mientras no haya dominio

> **No aplica**: se configuró el dominio propio antes de la primera publicación y la web se sirve en la raíz. No hizo falta `base` ni renombrar el repo. Se conserva como referencia por si alguna vez se publica sin dominio.

Una web de proyecto se sirve en `https://<usuario>.github.io/portafolio-web/`. Astro necesita `base: '/portafolio-web'` y `site: 'https://<usuario>.github.io'`. Con eso, Astro reescribe sus propios assets (`/_astro/…`) y el sitemap, pero **no** los enlaces escritos a mano. Romperían:

| Archivo | Qué rompe |
|---|---|
| `src/i18n/utils.ts` | `getLangFromUrl` lee `portafolio-web` como primer segmento, así que **todo se detecta como ES**. El mapa `routes`, el fallback `'/'`/`'/en/'` y la regla de prefijos comparan rutas sin base |
| `src/components/Header.astro` | `navLinks`, el logo (`/` y `/en/`), `/cv.pdf` y la comparación con `currentPath` para `aria-current` |
| `src/lib/content.ts` | `rutaProyectos` → enlaces de tarjetas, "volver" y subnavegación de `ProjectArticle` |
| `src/pages/404.astro` | Enlaces `/` y `/en/` |
| `src/layouts/BaseLayout.astro` | `/favicon.svg` |
| Markdown de `articulos/` | Hoy no tiene enlaces internos absolutos; vigilarlo |

Hay tres alternativas:

1. **Renombrar el repo a `<usuario>.github.io`** (recomendada).
   - Es la "web de usuario": se sirve en la raíz `https://<usuario>.github.io/`. **No hace falta `base` ni tocar ningún enlace**, solo `site`.
   - GitHub redirige la URL antigua del repo y `git remote` sigue funcionando (conviene actualizarlo con `git remote set-url`).
   - Solo hay una web de usuario por cuenta, y es justo para lo que sirve.
   - Cuando llegue el dominio, el nombre del repo deja de importar.
   - Coste: revisar el campo `github` de `src/content/proyectos/` que apunte a este repo (funciona por la redirección, pero mejor actualizarlo).
2. **Mantener el nombre y hacer el código consciente de `base`.**
   - Un helper (por ejemplo `url(path)` en `src/i18n/utils.ts`) que anteponga `import.meta.env.BASE_URL`.
   - `getLangFromUrl` y `getAlternateLangUrl` quitan la base antes de comparar y la ponen al devolver.
   - Hay que usar el helper en los 5 archivos de arriba.
   - Funciona igual con dominio (`BASE_URL` pasa a `/`), pero es una rama `fix:` de tamaño medio, con riesgo de olvidar algún enlace. Compruébala con `grep -rn 'href="/' dist` (solo deberían salir rutas con el prefijo).
3. **No activar Pages hasta tener el dominio**: cero cambios de rutas, pero la web no está publicada mientras tanto. Si se elige esto, el servidor tendría que seguir sirviendo la web hasta entonces, o no habría web.

### 5.5 Qué se pierde respecto a nginx y si importa

| nginx (ahora) | GitHub Pages | ¿Importa? |
|---|---|---|
| Cabeceras propias (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) | No se pueden poner cabeceras HTTP | Poco: web estática sin sesiones ni formularios propios. Se puede añadir `<meta name="referrer">` y una CSP por `<meta http-equiv>` en `BaseLayout` (aunque por meta no funcionan `frame-ancestors` ni `report-uri`) |
| `/_astro/` con caché de 1 año `immutable` | `Cache-Control: max-age=600` para todo | No: solo afecta a visitas repetidas, y la CDN de GitHub es rápida |
| HTML `no-cache` (cada deploy se ve al momento) | Hasta 10 minutos de caché tras publicar | Apenas. Recarga forzada si quieres comprobar algo |
| `gzip` | gzip/brotli automáticos | Se gana |
| HTTP en el tailnet | HTTPS con certificado y HSTS (en `github.io` ya viene incluido) | Se gana |
| `error_page 404 /404.html` | Pages sirve `/404.html` automáticamente (con la base también en webs de proyecto) | Igual. Con la opción 2 de 5.4, sus enlaces deben llevar la base |
| `/ruta` → 301 a `/ruta/` | Pages hace la misma redirección para carpetas con `index.html` | Igual; `trailingSlash: 'always'` sigue siendo correcto |

### 5.6 Dominio propio, más adelante

1. **Verificar el dominio en GitHub** (Settings personales → Pages → *Add a domain*). Se hace con un registro TXT y evita que otra cuenta lo reclame si algún día quitas la configuración.
2. **DNS** en el proveedor del dominio:
   - Para un subdominio (`www.<dominio>`): `CNAME` → `<usuario>.github.io`.
   - Para el dominio raíz: registros `A`/`AAAA` a las IPs de GitHub Pages que indica la documentación oficial (o `ALIAS`/`ANAME` si el proveedor lo permite).
   - Lo habitual es configurar los dos y que uno redirija al otro.
3. **Settings → Pages → Custom domain**. Con despliegue por Actions, el archivo `CNAME` en `public/` **no** se usa: manda el ajuste del repo. Después, marca **Enforce HTTPS** cuando el certificado esté listo (puede tardar).
4. **En el repo**, una rama `feat/dominio-propio` (`feat:`, publica):
   - `site: 'https://<dominio>'` en `astro.config.mjs`.
   - Quitar `base` si se usó la opción 2.
   - `canonical`/`hreflang`/`og:url` y `robots.txt` (pendientes de la auditoría de frontend).
5. Verificación:
   - `dig +short <dominio>` → IPs o CNAME de GitHub.
   - `curl -I https://<dominio>/` → `200`.
   - `curl -I https://<usuario>.github.io/` → `301` al dominio.

### 5.7 Futuro backend del formulario sin servidor

Sin servidor propio, el formulario necesita un servicio externo. De menos a más trabajo:

1. **Servicio de formularios** (Formspree, que ya está preparado con un ID de ejemplo; o Web3Forms, Basin…):
   - Basta con poner el ID real.
   - Plan gratuito con límite de envíos al mes y antispam básico.
   - Es lo recomendado a corto plazo.
2. **Función serverless propia** (por ejemplo, Cloudflare Workers en su plan gratuito):
   - Recibe el `POST`, valida, comprueba Cloudflare Turnstile y notifica (email con un proveedor transaccional, Telegram o ntfy).
   - Las credenciales van en los secrets del Worker, nunca en el repo.
   - Se despliega con su propio workflow.
   - Es lo más parecido al "backend propio" de PLAN.md y sirve como proyecto para el portafolio.
3. **Sin formulario**: enlace `mailto:` y redes, que ya están en la página de contacto.

En cualquier caso, mientras no haya uno configurado, conviene ocultar el formulario (decisión ya anotada en PLAN.md).

### 5.8 Documentación que hay que reescribir

| Archivo | Qué cambia |
|---|---|
| `docs/PLAN.md` | Reescribir como plan de Pages: fases de migración, dominio, formulario, linter y versión del `package.json`. Las fases 1, 3 y 4 actuales (Docker, servidor, Tailscale) pasan a una sección corta **"Histórico: servidor casero (retirado en vX.Y.Z)"**, o se eliminan (están en el historial). La decisión de "exposición pública" queda resuelta: Pages + dominio más adelante |
| `CLAUDE.md` | Reescribir "Deployment & CI/CD": sin "Image and nginx"; workflows `build` → `release` → `deploy` (Pages); `base`/`site`; publicar = versión nueva. Suavizar "Never commit server details" a una regla general (sin secrets ni datos personales no públicos), porque ya no hay servidor. Quitar de "Other notes" lo que se haya resuelto |
| `.claude/agents/infra-expert.md` | Rehacer el contexto: fuera Docker, nginx, compose, servidor, Tailscale y SSH; dentro Pages, environment `github-pages`, OIDC, DNS/dominio, semantic-release, Dependabot y seguridad de Actions. Sigue teniendo sentido como agente (CI, versionado, dominio, backend serverless futuro). Está versionado: commit `docs:` o `chore:` |
| `src/content/articulos/{es,en}/portafolio-web/index.md` | Hoy dice "empaquetada en Docker y desplegada en un servidor casero" y el stack lista Docker y Nginx. Reescribirlo con la arquitectura actual. **Recomendación**: contar la evolución (primero servidor casero con Docker + Tailscale, después migración a Pages y por qué), porque demuestra criterio. Es contenido visible: commit `fix:` (publica) |
| `docs/AUDITORIA-FRONTEND.md` | Menciones a nginx (404, barra final): basta con una nota o dejarlas como histórico |
| `README.md` | Hoy solo tiene el título; opcional: URL de la web y cómo se publica |

## 6. Plan de acción

> Recordatorio de Conventional Commits:
>
> - `fix:` → versión parche **y publicación**; `feat:` → versión minor y publicación.
> - `ci:`, `chore:`, `docs:` y `refactor:` no publican.
> - Con merge commit, semantic-release analiza **todos** los commits de la rama: si uno es `feat:`, la rama entera publica.
> - El workflow que se ejecuta al mergear es el de la propia rama mergeada.

### 6.1 Antes de empezar (P0, sin rama)

1. **Decidir la URL** (5.4). Si se elige la opción 1: Settings → General → *Repository name* → `<usuario>.github.io`, y después `git remote set-url origin <nueva-url>` en local.
2. Settings → Pages → *Build and deployment* → Source: **GitHub Actions**.
3. Ajustes de GitHub que no dependen de la migración:
   - **Ruleset para `main`** (I2): Settings → Rules → Rulesets → *New branch ruleset* sobre la rama por defecto:
     - *Restrict deletions* y *Block force pushes*.
     - *Require a pull request* (0 aprobaciones).
     - *Require status checks* → `build`.
     - *Repository admin* en la bypass list para emergencias.
   - **Seguridad** (I6):

     ```sh
     gh api -X PUT repos/{owner}/{repo}/vulnerability-alerts
     gh api -X PUT repos/{owner}/{repo}/automated-security-fixes
     gh api -X PATCH repos/{owner}/{repo} \
       -f 'security_and_analysis[secret_scanning][status]=enabled' \
       -f 'security_and_analysis[secret_scanning_push_protection][status]=enabled'
     ```

   - **Merges** (I7): `gh repo edit --enable-squash-merge=false --enable-rebase-merge=false --delete-branch-on-merge`.

### 6.2 Ramas del repo (en este orden)

**Rama 1 — `feat/github-pages`** (`ci:` + `feat:` → minor, **primera publicación en Pages**)

- Commit `ci: despliegue en GitHub Pages en lugar del servidor`:
  - `build.yml` según 5.3.
  - Borrar `.github/workflows/deploy.yml` para que nada vuelva a intentar conectar con el servidor.
- Commit `feat: publicación en GitHub Pages`:
  - `astro.config.mjs` con `site: 'https://<usuario>.github.io'` (y `base` solo con la opción 2 de 5.4, junto con el helper de rutas en esta misma rama).
  - Hace falta un `feat:`/`fix:` para que se cree versión y se publique la primera vez.
- Antes del PR, en local: `npm run build && npm run preview`, y navegar por el menú, el selector de idioma (en páginas EN debe ir a ES) y una URL inventada (404).
- Verificación tras el merge:
  - El run tiene los jobs `build` → `release` → `deploy` en verde.
  - Settings → Pages muestra la URL.
  - `curl -I https://<usuario>.github.io/` → `200`.
  - `curl -sI https://<usuario>.github.io/sobre-mi | grep -i location` → `/sobre-mi/`.
  - Una URL inventada devuelve tu 404.
- A partir de aquí el servidor deja de recibir versiones (sigue sirviendo la v1.3.1 hasta que lo apagues en 6.3).

**Rama 2 — `chore/retirar-docker`** (`chore:`, no publica)

- Borrar `Dockerfile`, `.dockerignore`, `nginx/` e `infra/`.
- Comprobar: `npm run build` sigue en verde y `git grep -n -i "docker\|nginx\|compose"` solo devuelve documentación (rama 3) y el artículo (rama 4).

**Rama 3 — `docs/infra-github-pages`** (`docs:`, no publica)

- `docs/PLAN.md`, `CLAUDE.md` y `.claude/agents/infra-expert.md` según 5.8.
- En `docs/PLAN.md`, marcar como resuelta la decisión de exposición y anotar la versión de la primera publicación en Pages.

**Rama 4 — `fix/articulo-infraestructura`** (`fix:` → parche, publica)

- Reescribir `src/content/articulos/es/portafolio-web/index.md` y su versión EN (5.8): stack sin Docker/Nginx, despliegue en Pages y, si quieres, la historia de la migración.

**Rama 5 — `ci/acciones-fijadas`** (`ci:`, no publica) — I3, I5, I8, I11

- Subir `checkout`/`setup-node` a la v7 (leer antes las notas de versión) y fijar **todas** las acciones por SHA con la versión en un comentario:

  ```yaml
  - uses: actions/checkout@<sha-40-caracteres> # v7.0.1
    with:
      persist-credentials: false   # en build y deploy; en release NO (semantic-release hace push del tag)
  ```

  SHA: `gh api repos/actions/checkout/git/ref/tags/v7.0.1 --jq '.object.sha,.object.type'`. Si `type` es `tag`, hay que hacer `gh api repos/actions/checkout/git/tags/<sha> --jq .object.sha`.
- `npx --yes semantic-release@24.2.9` (versión exacta). No subas a 25/26 sin revisar los requisitos de Node.
- Después: Settings → Actions → *Require actions to be pinned to a full-length commit SHA*.
- Verificación: `grep -nE "uses: [^@]+@v[0-9]" .github/workflows/*.yml` no devuelve nada; el run no muestra avisos de Node 20.

**Rama 6 — `ci/dependabot`** (`ci:`, no publica) — I6

`.github/dependabot.yml`:

```yaml
version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule: { interval: weekly }
    cooldown: { default-days: 7 }          # no coger versiones recién publicadas
    commit-message: { prefix: ci }
    groups: { acciones: { patterns: ["*"] } }
  - package-ecosystem: npm
    directory: /
    schedule: { interval: weekly }
    cooldown: { default-days: 7 }
    commit-message: { prefix: fix, prefix-development: chore }
    groups: { npm-menores: { update-types: [minor, patch] } }
```

Sin Docker, desaparece el ecosistema `docker`.

**Rama 7 — `fix/dependencias-npm`** (`fix:` → parche, publica) — I4

- `npm audit fix` (sin `--force`) y `npm install astro@^5.18.2 @astrojs/sitemap@^3.7.7`. Después, `npm run build` y comparar `dist/` antes y después.
- `astro` 7 y `sharp` 0.35 son versiones mayores: van en ramas aparte, tras leer las guías de migración.
- Verificación: `npm audit --omit=dev`, y anotar lo que quede y por qué.

**Rama 8 — `ci/node-24`** (`ci:`, no publica) — I9

- `.nvmrc` con `24` y `node-version-file: .nvmrc` en los jobs de `build.yml`.
- Opcional, en un commit `chore:`: `"engines": { "node": ">=22.12" }`.

**Después** (ya en PLAN.md):

- ~~`ci/version-en-build` (I12)~~: resuelto en v1.5.0.
- `ci/linter` (I13).
- `feat/dominio-propio` (5.6).
- Formulario (5.7).

### 6.3 Limpieza fuera del repo (checklist)

Hazlo **después** de que la rama 1 haya publicado bien en Pages. Ningún resultado de estos comandos va al repo.

**Servidor**

- [ ] Parar y borrar la web: `docker rm -f portafolio-web-1`, y después `docker image ls '*/portafolio-web'` → `docker image rm <imagen>:<version>` para cada una.
- [ ] Si llegaste a configurar `tailscale serve`: `sudo tailscale serve reset`.
- [ ] Borrar el usuario de despliegue y su clave: `sudo deluser --remove-home <usuario-deploy>`. Comprueba con `getent group docker` que ya no aparece.
- [ ] El servidor **sigue en uso** para otras cosas ajenas a este repo: no se apaga ni se saca del tailnet. Mantener las actualizaciones al día y no publicar puertos en `0.0.0.0` sin querer (Docker se salta `ufw`).

**Tailscale (consola)**

- [ ] Settings → OAuth clients → revocar el cliente del CI.
- [ ] Access controls: quitar `tag:<tag-ci>` de `tagOwners`, sus reglas/grants y los `tests`.
- [ ] Machines: no debe quedar ningún nodo efímero del CI (desaparecen solos).

**GitHub**

- [ ] Borrar los secrets: `for s in TS_OAUTH_CLIENT_ID TS_OAUTH_SECRET DEPLOY_SSH_KEY DEPLOY_KNOWN_HOSTS DEPLOY_HOST DEPLOY_USER; do gh secret delete "$s"; done` y comprobar con `gh secret list` (debe quedar vacío).
- [ ] Borrar el paquete de GHCR: en tu perfil → Packages → `portafolio-web` → Package settings → *Delete this package*. Por API necesita el scope `delete:packages`.
- [ ] Borrar la caché de buildx: `gh cache delete --all`.
- [ ] Borrar el run con el usuario en el log (I10): `gh run delete 47157916957`.
- [ ] Settings → Environments: solo debe quedar `github-pages`, con despliegue limitado a `main`.

**Local**

- [ ] Borrar la copia local de la clave privada del CI si la guardaste, y su entrada en `known_hosts` si la añadiste.

## 7. Para empezar

1. Decidir la URL: renombrar el repo a `<usuario>.github.io` (recomendado) o mantener el nombre y hacer los enlaces conscientes de `base`.
2. Activar Pages con Source "GitHub Actions", y crear el ruleset de `main` y la seguridad de GitHub (6.1).
3. Rama 1 `feat/github-pages`: cambiar `build.yml`, borrar `deploy.yml` y poner `site`. Comprobar la web en `github.io`, incluido el selector de idioma y la 404.
4. Checklist 6.3: apagar la web del servidor, borrar el usuario, el OAuth client, los secrets y el paquete GHCR.
5. Ramas 2-4: retirar Docker, reescribir la documentación y actualizar el artículo del proyecto.
6. Ramas 5-8 (acciones por SHA, Dependabot, dependencias, Node 24). El dominio propio, cuando el portafolio esté casi acabado.
