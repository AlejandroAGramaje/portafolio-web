// Funciones compartidas para leer las colecciones de contenido.
// Así las páginas ES y EN no repiten la misma lógica (y no se desincronizan).
import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n/utils';

export type Proyecto = CollectionEntry<'proyectos'>;
export type Articulo = CollectionEntry<'articulos'>;

// Proyectos ordenados por "order". Los borradores (draft: true) solo se ven
// en desarrollo (npm run dev), nunca en la build de producción.
export async function getProyectos(): Promise<Proyecto[]> {
  return (await getCollection('proyectos', ({ data }) => import.meta.env.DEV || !data.draft))
    .sort((a, b) => a.data.order - b.data.order);
}

// Artículos de un idioma: los que están en la carpeta articulos/<lang>/
export const getArticulos = (lang: Lang): Promise<Articulo[]> =>
  getCollection('articulos', (a) => a.id.startsWith(`${lang}/`));

// Quita el prefijo de idioma del id: 'es/portafolio-web/infra' → 'portafolio-web/infra'
export const slugDe = (id: string, lang: Lang) => id.slice(lang.length + 1);

// Descripción del proyecto en el idioma pedido (en inglés, si falta, la española)
export const descripcion = (p: Proyecto, lang: Lang) =>
  lang === 'en' ? (p.data.description_en ?? p.data.description) : p.data.description;

// Ids de los proyectos que tienen página de detalle en ese idioma,
// es decir, los que tienen articulos/<lang>/<proyecto>/index.md.
// El id de ese index es '<lang>/<proyecto>', así que su slug coincide con el id del proyecto.
export async function getProyectosConDetalle(lang: Lang): Promise<Set<string>> {
  const articulos = await getArticulos(lang);
  return new Set(articulos.map((a) => slugDe(a.id, lang)));
}

// Ruta base del listado de proyectos en cada idioma
export const rutaProyectos = (lang: Lang) => (lang === 'en' ? '/en/projects/' : '/proyectos/');
