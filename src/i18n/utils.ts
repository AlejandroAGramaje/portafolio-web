import { ui, defaultLang } from './ui';

export type Lang = keyof typeof ui;

// Detecta el idioma a partir de la URL (/en/... → 'en', cualquier otra → 'es')
export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  if (first in ui) return first as Lang;
  return defaultLang as Lang;
}

// Devuelve la función t() para traducir claves
export function useTranslations(lang: Lang) {
  return function t(key: keyof typeof ui[typeof defaultLang]): string {
    return ui[lang][key] ?? ui[defaultLang as Lang][key];
  };
}

// Texto de contenido (src/data/): igual en los dos idiomas (string) o traducido ({ es, en })
export type Texto = string | Record<Lang, string>;

// Elige el texto del idioma pedido
export function pick(value: Texto, lang: Lang): string {
  return typeof value === 'string' ? value : value[lang];
}

// Mapa ES → EN de las páginas fijas, con barra final (así son las URLs de la build y de GitHub Pages).
// Las rutas con slug (/proyectos/<slug>/) no van aquí: se resuelven por prefijo más abajo.
const routes: Record<string, string> = {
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
    if (from === '/' || from === '/en/') continue;   // la portada no es prefijo de nada
    if (path.startsWith(from)) return to + path.slice(from.length);
  }

  // 3. Sin equivalente: portada del otro idioma
  return isEn ? '/' : '/en/';
}