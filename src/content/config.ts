import { defineCollection, z } from 'astro:content';

const proyectos = defineCollection({
  type: 'content',
  schema: z.object({
    title:       z.string(),
    description: z.string(),
    stack:       z.array(z.string()),
    github:      z.string().url(),
    demo:        z.string().url().optional(),
    featured:    z.boolean().default(false),
    order:       z.number().default(99),   // controla el orden en la página
  }),
});

export const collections = { proyectos };