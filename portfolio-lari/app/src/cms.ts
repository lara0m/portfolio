import { cacheLife } from 'next/cache'
import { createCms } from 'v0-cms'
import config from '../../v0-cms.config'
import type { PortfolioProfile, Project } from './data/projects'

const cms = createCms({ config })

export async function getPortfolioContent(): Promise<{
  profile: PortfolioProfile | null
  projects: Project[]
}> {
  'use cache'
  cacheLife('max')

  const [profileEntry, projectEntries] = await Promise.all([
    cms.getEntry('profile', 'lara'),
    cms.getEntries('projects'),
  ])

  const profile = profileEntry?.data.status === 'published'
    ? {
        name: profileEntry.data.name,
        role: profileEntry.data.role,
        introSummary: profileEntry.data.introSummary,
        email: profileEntry.data.email,
        phone: profileEntry.data.phone,
        github: profileEntry.data.github,
        githubLabel: profileEntry.data.githubLabel,
        linkedin: profileEntry.data.linkedin,
        linkedinLabel: profileEntry.data.linkedinLabel,
        bio: profileEntry.data.bio,
      }
    : null

  const projects = projectEntries
    .filter((entry) => entry.data.status === 'published')
    .map(({ slug, data }) => ({
      id: slug,
      title: data.title,
      category: data.category,
      description: data.description,
      image: data.image ?? null,
      techs: data.techs,
      meta: data.meta,
      featured: data.featured,
      order: data.order,
      links: data.links,
    }))

  return { profile, projects }
}
