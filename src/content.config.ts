// ── Colección nueva: Proyectos ────────────────────────────────
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const proyectos = defineCollection({
  loader: glob({ base: './src/content/proyectos', pattern: '*.{md,mdx}' }),
  schema: z.object({
    title:          z.string(),
    description:    z.string(),
    description_en: z.string().optional(), // ← campo nuevo
    stack:          z.array(z.string()),
    github:         z.string().url(),
    demo:           z.string().url().optional(),
    featured:       z.boolean().default(false),
    order:          z.number().default(99),
  }),
});
 
export const collections = {proyectos };
 