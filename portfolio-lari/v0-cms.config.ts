import { z } from 'zod'
import { defineCollection, defineConfig, fields } from 'v0-cms/config'

export default defineConfig({
  collections: {
    profile: defineCollection({
      label: 'Perfil',
      body: false,
      titleField: 'name',
      schema: z.object({
        name: z.string().min(1),
        role: z.string().min(1),
        introSummary: fields.textarea(),
        email: fields.email(),
        phone: z.string().min(1),
        github: fields.url(),
        githubLabel: z.string().min(1),
        linkedin: fields.url(),
        linkedinLabel: z.string().min(1),
        bio: z.array(fields.textarea()).min(1),
        status: z.enum(['draft', 'published']).default('draft'),
      }),
    }),
    projects: defineCollection({
      label: 'Proyectos',
      body: false,
      titleField: 'title',
      sortBy: 'order',
      sortOrder: 'asc',
      schema: z.object({
        title: z.string().min(1),
        category: z.string().min(1),
        description: fields.textarea(),
        image: fields.image().optional(),
        techs: z.array(z.string()).default([]),
        meta: z.string().min(1),
        featured: z.boolean().default(false),
        order: z.number().int().min(0),
        links: z.array(z.object({ label: z.string().min(1), url: fields.url() })).default([]),
        status: z.enum(['draft', 'published']).default('draft'),
      }),
    }),
  },
})
