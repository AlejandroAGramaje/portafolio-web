# Auditoría del frontend y plan de acción

Auditoría de `src/`, `astro.config.mjs`, `package.json`, `tsconfig.json` y `public/`. La build termina sin avisos, pero el HTML generado tiene fallos visibles en producción.

> Las secciones 1 a 7 son la auditoría original y se conservan como registro: las rutas de archivo, los números de línea y las menciones a nginx (el servidor de entonces) describen el código de aquel momento. Hoy la web se publica en GitHub Pages (`https://alejandroagramaje.me`). El estado actual está en la tabla de abajo.

## Estado

| Rama (sección 6) | Estado | Versión |
|---|---|---|
| 1 — páginas de detalle + selector de idioma | Hecha | v1.1.0 + v1.1.1 |
| 2 — `fix/layout-idioma-header` | Hecha | v1.1.2 |
| 3 — `fix/404-y-enlaces-rotos` | Hecha | v1.1.3 |
| 4 — `fix/textos-y-erratas` | Hecha | v1.1.4 |
| 5 — `feat/proyectos-borrador` | Hecha | v1.2.0 |
| 6 — `refactor/i18n-textos` | Hecha | sin versión (`refactor:`) |
| 7 — `refactor/componentes-proyectos` | Hecha | sin versión (`refactor:`) |
| 8 — vistas y datos (`src/components/views/` + `src/data/`) | Hecha | v1.2.1 |
| 9 — `chore/limpieza-config` | Hecha | sin versión (`chore:` / `docs:` / `ci:`) |
| 10 — `feat/responsive` | Hecha | v1.3.0 |
| 11 — `fix/contraste-y-encabezados` | Hecha | v1.3.1 |
| 12 — `feat/seo-dominio` | **Pendiente** (el dominio ya está decidido y `site` configurado; faltan `canonical`, `hreflang`, `og:url`, `og:image` y `robots.txt`) | — |
| 13 — `perf/fuentes` | Hecha | v1.3.2 |
| 13 — `feat/favicon` | **Aparcada** (decisión de estilo/marca pendiente) | — |
| Rediseño — escalado por alto de pantalla, títulos a dos tonos y vistas | Hecha | v1.4.0 |
| Publicación en GitHub Pages con dominio propio | Hecha | v1.5.0 |
| 14 — `refactor/limpieza-codigo` (sin `PageHeader`, sin `featured`, sin `sharp`, comentarios y docs al día) | Hecha | sin versión (`refactor:` / `chore:` / `docs:`) |

Quedó pendiente de las ramas hechas:

- **Formulario de contacto**: ya no usa Formspree. No tiene backend: al enviar, abre el programa de correo del visitante con un `mailto:` con asunto y cuerpo (`ContactView`). Un envío real (servicio de formularios o backend propio) queda para más adelante; ver `docs/AUDITORIA-INFRA.md`.
- **CV**: el botón está oculto con `cv = null` en `src/data/contact.ts` hasta tener el PDF revisado.
- **Artículo y descripción del proyecto `portafolio-web`**: seguían contando el despliegue en el servidor propio; se corrigen en `fix/contenido-github-pages`.
- **Sin decidir**: el texto de la bio, la titulación, Kamal y el nombre "Portfolio".

## 1. Bugs reales

| # | Problema | Dónde | Cómo verlo |
|---|---|---|---|
| B1 | El selector de idioma lleva siempre a la portada: en la build las URLs tienen barra final (`/proyectos/`) y el mapa `routes` no; tampoco cubre `/proyectos/<slug>/` | `src/i18n/utils.ts` | `grep lang-toggle dist/proyectos/index.html` → `href="/en/"` |
| B2 | Una `s` suelta al inicio del `<body>` en todas las páginas | `src/components/Header.astro:18` | `dist/index.html` empieza con `<body> s` |
| B3 | `<html lang="es">` fijo: las páginas EN se declaran en español | `src/layouts/BaseLayout.astro:17` | `dist/en/index.html` |
| B4 | No hay página 404 (nginx espera `/404.html`) | falta `src/pages/404.astro` | URL inventada en el servidor |
| B5 | El botón CURRÍCULUM descarga `/cv.pdf`, que no existe | `Header.astro:44` | clic → 404 |
| B6 | El formulario de contacto apunta a un ID de Formspree de ejemplo | `contacto.astro`, `en/contact.astro` | enviar → falla |
| B7 | Los placeholders (`hola`, `me_encanta`, `que_tal`) se publican con enlaces a un dominio ajeno | `src/content/proyectos/` | `/proyectos/` |
| B8 | El menú enlaza sin barra final → un 301 de nginx en cada clic | `Header.astro:12-15` | pestaña Red |
| B9 | No hay ningún `@media`: en móvil se desbordan el menú, el titular de la portada, las columnas de contacto y la tarjeta destacada | todas las páginas | DevTools a 375px |
| B10 | `font-weight: 3000` (valor no válido) | `sobre-mi.astro`, `en/about.astro` | DevTools |
| B11 | Se usa el peso 600 de Space Grotesk, pero solo se cargan 400/500/700 | `experiencia.astro` (y EN) | cosmético |
| B12 | `--text-muted` sobre `--bg` tiene un contraste de 3,9:1 (< 4,5:1 WCAG AA) | `global.css` | `#665F56` → 5,2:1 |

## 2. Incoherencias ES ↔ EN

- **El stack técnico es distinto en `sobre-mi` y `en/about`**: decidir cuál es el real.
- **La bio en ES tiene un texto de prueba** con faltas; la EN sigue con placeholders.
- **El nombre de la universidad es distinto en cada idioma**: usar el nombre oficial en los dos.
- **`<title>` en inglés en páginas ES** (Projects, About, Experience).
- **Los h1 en ES mezclan inglés y español.** Decidir un criterio común.
- **Hay tres formas distintas de obtener `t()`.** Varias páginas ES tienen textos escritos a mano aunque existe la clave. `en/experience.astro` importa `t` y no lo usa. Hay claves que no se usan y `languages` tampoco se usa.
- **Textos fijos que no se traducen:** "Navegación principal", `aria-label="Switch to EN"`, "← PROYECTOS" y "EN ESTE PROYECTO" en los moldes.
- **Erratas:** "Ingeneria Informatica" (`ui.ts`), "Practicas… creacion" (`experiencia.astro`), espacios sobrantes en el título del máster.

## 3. Duplicación y código sobrante

| Se repite | Copias | Propuesta |
|---|---|---|
| Tarjeta de proyecto (destacada + normal) | 4 | `src/components/ProjectCard.astro` |
| Cabecera de página (título sólido/contorno + subtítulo) | 8 | `src/components/PageHeader.astro` |
| Moldes `[...slug].astro` (lógica + CSS) | 2 | `src/components/ProjectArticle.astro` + helper en `src/lib/` |
| Estilos del Markdown | 2 | `src/styles/prose.css` |
| `getCollection` + orden + "¿tiene detalle?" | 2 | `src/lib/content.ts` |

Código que sobra:

- `.resume-btn` definido dos veces en `Header.astro`.
- Un `header-rule` oculto en `sobre-mi.astro`.
- Un `;;` en `index.astro`.
- `getDesc = (p: any)`: mejor tiparlo con `CollectionEntry<'proyectos'>`.
- Comentarios de trabajo en `content.config.ts`.
- Un comentario sobre Vercel en `astro.config.mjs`.
- `strictNullChecks` redundante en `tsconfig.json`.

## 4. Accesibilidad y SEO

- **Imprescindible:**
  - `lang` dinámico.
  - `aria-label` del menú y del selector de idioma traducidos a cada idioma.
  - `hreflang` y `lang` en el enlace de cambio de idioma.
  - `aria-current="page"` en el enlace activo.
- **Recomendado:**
  - Jerarquía `h2`/`h3` correcta en experiencia.
  - `aria-label` con el nombre del proyecto en los enlaces repetidos ("GITHUB →", "SABER MÁS →").
- **Con el dominio (pendiente, rama 12):**
  - ~~`site` real~~: hecho, `https://alejandroagramaje.me`.
  - `canonical`, `hreflang`, `og:url`, `og:locale` y `og:image` en `BaseLayout`.
  - `public/robots.txt`.
- **Otros:**
  - Favicons propios.
  - Fuentes con `<link rel="preconnect">` + `<link>` en lugar de `@import` dentro de `global.css`.
- **Datos personales:**
  - Revisar si se quiere mantener el email escrito en las páginas de contacto (el repo es público).
  - Antes de subir un `cv.pdf` a `public/`, quitarle los datos que no deban publicarse.

## 5. Estructura de carpetas objetivo

```text
src/
├── components/
│   ├── Header.astro
│   ├── PageHeader.astro         NUEVO (más tarde sustituido por TaglineHeader y eliminado)
│   ├── ProjectCard.astro        NUEVO
│   ├── ProjectArticle.astro     NUEVO
│   └── views/                   OPCIONAL: una vista por página con prop `lang`
├── content/
│   ├── articulos/{es,en}/<proyecto>/index.md
│   └── proyectos/*.md           (+ campo `draft`)
├── content.config.ts
├── data/                        OPCIONAL (va con views/): datos bilingües en un solo sitio
├── i18n/
│   ├── ui.ts
│   └── utils.ts                 exporta `Lang`; rutas con barra final + prefijos
├── layouts/BaseLayout.astro     lang dinámico, hreflang/canonical
├── lib/content.ts               NUEVO: getProyectos(), getArticulos(lang), slugDe()
├── pages/                       se mantienen duplicadas ES/EN
│   └── 404.astro                NUEVO
└── styles/
    ├── global.css
    └── prose.css                NUEVO
public/
├── favicon.svg / favicon.ico    propios
└── robots.txt                   cuando haya dominio
```

No se recomienda migrar a rutas `[lang]`: las URLs ES/EN tienen nombres distintos (`sobre-mi` / `about`) y habría que mapearlas igualmente. La opción `views/` + `data/` evita que ES y EN se desincronicen sin tocar el enrutado. Aplicarla página a página y solo si compensa.

## 6. Plan de acción por ramas (TBD)

> Conventional Commits: `style:` es formato del código, **no CSS**. Un cambio visual es `fix:`/`feat:` (despliega). `perf:` genera versión de parche.

### Fase 1 — Bugs visibles (imprescindible)

**Rama 1 — la actual (cerrarla)**

1. Commit `feat: páginas de detalle de proyectos con artículos bilingües`. Genera una versión minor y despliega.
2. Commit `fix: selector de idioma con barra final y rutas de proyecto` (paso 9).
3. Los cambios de `build.yml` y `docs/` van en commits aparte, con `ci:` y `docs:`.

Paso 9, en `src/i18n/utils.ts` (sustituye desde el mapa de rutas):

```ts
export type Lang = keyof typeof ui;   // y quitar el `type Lang` de arriba

// Claves CON barra final: así son las URLs de la build y de nginx
export const routes: Record<string, string> = {
  '/':             '/en/',
  '/sobre-mi/':    '/en/about/',
  '/experiencia/': '/en/experience/',
  '/proyectos/':   '/en/projects/',
  '/contacto/':    '/en/contact/',
};

const routesReverse: Record<string, string> = Object.fromEntries(
  Object.entries(routes).map(([es, en]) => [en, es])
);

const withSlash = (p: string) => (p.endsWith('/') ? p : `${p}/`);

export function getAlternateLangUrl(url: URL): string {
  const path = withSlash(url.pathname);
  const isEn = getLangFromUrl(url) === 'en';
  const map  = isEn ? routesReverse : routes;

  // 1. Coincidencia exacta: /sobre-mi/ ↔ /en/about/
  if (map[path]) return map[path];

  // 2. Rutas con slug (mismo slug en los dos idiomas)
  for (const [from, to] of Object.entries(map)) {
    if (from === '/' || from === '/en/') continue;   // la portada no es prefijo
    if (path.startsWith(from)) return to + path.slice(from.length);
  }

  // 3. Sin equivalente: portada del otro idioma
  return isEn ? '/' : '/en/';
}
```

- En `Header.astro`, poner la barra final en todos los `href` del menú (por ejemplo `'/proyectos/'`).
- Recomendado: `trailingSlash: 'always'` en `astro.config.mjs`, para que el dev se comporte como producción.
- Límite conocido: si un artículo existe solo en un idioma, el selector lleva a la 404.
- Comprobar: `npm run build` y hacer `grep lang-toggle` en `dist/proyectos/index.html` (`/en/projects/`), `dist/proyectos/portafolio-web/index.html` (`/en/projects/portafolio-web/`) y `dist/en/about/index.html` (`/sobre-mi/`).

**Rama 2 — `fix/layout-idioma-header`** (`fix:`)

- `BaseLayout`:
  - `lang={getLangFromUrl(Astro.url)}` y `og:locale` según el idioma.
  - `title` y `description` obligatorios, o con valores por defecto neutros.
- `Header`:
  - Borrar la `s` suelta y el `.resume-btn` duplicado.
  - Nuevas claves `nav.label` y `nav.switch` en `ui.ts`.
  - `aria-current`, `hreflang` y `lang` en el enlace de idioma.
- `index.astro`: quitar el `;;` y usar `useTranslations('es')`.
- Comprobar que `dist/en/index.html` tiene `lang="en"` y que `dist/index.html` ya no tiene la `s`.

**Rama 3 — `fix/404-y-enlaces-rotos`** (`fix:`)

- `src/pages/404.astro`, bilingüe en un solo archivo. Se genera como `dist/404.html`, el que espera nginx.
- CV: subir el PDF ya revisado u ocultar el botón.
- Formulario: configurar el ID real de Formspree o quitar el formulario hasta tenerlo.

**Rama 4 — `fix/textos-y-erratas`** (`fix:`)

- Erratas, nombre de la universidad, stack igual en ES y EN, `<title>` de las páginas ES y criterio para los h1.
- `font-weight: 3000` → `700`, y el peso 600 → 500/700 (o cargar el 600).

**Rama 5 — `feat/proyectos-borrador`** (`feat:`, recomendado)

- Campo `draft: z.boolean().default(false)` en el schema y `draft: true` en los placeholders.
- `getCollection('proyectos', ({ data }) => import.meta.env.DEV || !data.draft)`.

### Fase 2 — Refactors (sin cambio visible, `refactor:`, no despliegan)

> Compara `dist/` antes y después (`diff -r`). Si cambia algo visible, el commit ya no es `refactor:`.

**Rama 6 — `refactor/i18n-textos`** (imprescindible antes de añadir más páginas)

- Todas las páginas ES con `useTranslations('es')`.
- Pasar a `t()` todos los textos escritos a mano, también los de los moldes.
- Eliminar las claves y exportaciones que no se usen.

**Rama 7 — `refactor/componentes-proyectos`**

- `src/lib/content.ts`:

  ```ts
  import { getCollection, type CollectionEntry } from 'astro:content';
  import type { Lang } from '../i18n/utils';

  export async function getProyectos() {
    return (await getCollection('proyectos', ({ data }) => import.meta.env.DEV || !data.draft))
      .sort((a, b) => a.data.order - b.data.order);
  }
  export const getArticulos = (lang: Lang) =>
    getCollection('articulos', (a) => a.id.startsWith(`${lang}/`));
  export const slugDe = (id: string, lang: Lang) => id.slice(lang.length + 1);
  export const descripcion = (p: CollectionEntry<'proyectos'>, lang: Lang) =>
    lang === 'en' ? (p.data.description_en ?? p.data.description) : p.data.description;
  ```

- Componentes `ProjectCard`, `PageHeader` y `ProjectArticle`.
- Cada `[...slug].astro` se queda en unas pocas líneas:

  ```astro
  ---
  import ProjectArticle from '../../components/ProjectArticle.astro';
  import { getArticulos, slugDe } from '../../lib/content';

  export async function getStaticPaths() {
    const articulos = await getArticulos('es');
    return articulos.map((articulo) => ({
      params: { slug: slugDe(articulo.id, 'es') },
      props:  { articulo },
    }));
  }
  ---
  <ProjectArticle articulo={Astro.props.articulo} lang="es" />
  ```

  `getStaticPaths` se ejecuta aislado: solo puede usar `import`, no variables de la página.
- Mover los estilos del Markdown a `src/styles/prose.css`.

**Rama 8 (opcional) — `refactor/vistas-<pagina>`**

- `views/` + `data/`, una página cada vez. Empezar por "sobre mí", que es la que tiene el stack desincronizado.

**Rama 9 — `chore/limpieza-config`** (`chore:` / `docs:`)

- Arreglar el comentario de `site`, quitar `strictNullChecks` y borrar los comentarios de trabajo.
- Actualizar `CLAUDE.md`: sin `astro check`, el Markdown ya se renderiza y existe la colección `articulos`.

### Fase 3 — Pulido visible

**Rama 10 — `feat/responsive`** (muy recomendable)

- Un punto de corte común (`@media (max-width: 768px)`), página a página:
  - Header: el menú pasa a ocupar el ancho completo.
  - Portada: titular sin `nowrap`.
  - Contacto y experiencia: una sola columna.
  - Tarjeta destacada: una sola columna.
- Comprobar a 375, 768 y 1280px.

**Rama 11 — `fix/contraste-y-encabezados`**

- `--text-muted: #665F56`.
- `h2`/`h3` en experiencia.
- `aria-label` en los enlaces de las tarjetas.

**Rama 12 — `feat/seo-dominio`** (el dominio ya está decidido: `alejandroagramaje.me`)

- `site` real, `canonical`, `hreflang`, `og:url`, `og:image` y `robots.txt`.

**Rama 13 — `feat/favicon` y `perf/fuentes`**

## 7. Para empezar

1. Cerrar la rama actual con el paso 9 y comprobarlo con `grep lang-toggle` en `dist/`. Commits separados y merge.
2. `fix/layout-idioma-header`: unos 15 minutos y quita fallos que ya están en producción.
3. 404 + CV + formulario, y después las erratas. Con eso la web queda sin fallos visibles.
4. `draft` para los placeholders, si molestan en producción.
5. Refactors `i18n-textos` y `componentes-proyectos`, comparando `dist/` antes y después.
6. Por último responsive, contraste, SEO y favicon.
