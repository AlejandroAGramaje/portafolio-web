// Colecciones de contenido (Markdown). Las funciones para leerlas están en src/lib/content.ts.
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';


// ── Proyectos ─────────────────────────────────────────────────
// Un archivo por proyecto en src/content/proyectos/. Solo se usa el frontmatter:
// alimenta las tarjetas del listado (/proyectos/ y /en/projects/).
const proyectos = defineCollection({
  loader: glob({ base: './src/content/proyectos', pattern: '*.{md,mdx}' }),
  schema: z.object({
    title:          z.string(),
    description:    z.string(),
    description_en: z.string().optional(), // si falta, la versión EN usa `description`
    stack:          z.array(z.string()),
    github:         z.string().url(),
    demo:           z.string().url().optional(),
    featured:       z.boolean().default(false), // sin uso visual en el listado actual (filas iguales)
    order:          z.number().default(99),
    draft:          z.boolean().default(false), // true = solo se ve en `npm run dev`, no en la build
  }),
});


// ── Artículos ─────────────────────────────────────────────────
// Páginas de detalle de cada proyecto: articulos/<lang>/<proyecto>/*.md.
// index.md es el resumen (/proyectos/<proyecto>/); el resto, subartículos.
// Los renderizan los moldes [...slug].astro mediante ProjectArticle.
const articulos = defineCollection({
  loader: glob({base: './src/content/articulos', pattern: '**/*.md'}),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    order: z.number().default(99),
  })
})

export const collections = {proyectos,articulos};
