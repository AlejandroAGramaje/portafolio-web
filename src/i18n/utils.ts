import { ui, defaultLang } from './ui';

type Lang = keyof typeof ui;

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

// Mapa ES → EN (ajusta los paths españoles a los nombres reales de tus archivos)
const routes: Record<string, string> = {
  '/':            '/en/',
  '/sobre-mi':    '/en/about',
  '/experiencia': '/en/experience',
  '/proyectos':   '/en/projects',
  '/contacto':    '/en/contact',
};

// Mapa inverso EN → ES (se genera solo a partir del anterior)
const routesReverse: Record<string, string> = Object.fromEntries(
  Object.entries(routes).map(([es, en]) => [en, es])
);

export function getAlternateLangUrl(url: URL): string {
  const pathname = url.pathname;

  if (pathname.startsWith('/en')) {
    // Inglés → Español
    return routesReverse[pathname] ?? '/';
  } else {
    // Español → Inglés
    return routes[pathname] ?? '/en/';
  }
}