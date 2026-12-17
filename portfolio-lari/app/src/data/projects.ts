export type ProjectLink = { label: string; url: string }

export type Project = {
  id: string
  title: string
  category: string
  description: string
  image: string | null
  techs: string[]
  meta: string
  featured: boolean
  order: number
  links: ProjectLink[]
}

export type PortfolioProfile = {
  name: string
  role: string
  introSummary: string
  email: string
  phone: string
  github: string
  githubLabel: string
  linkedin: string
  linkedinLabel: string
  bio: string[]
}

export const OTHERS_TITLE = 'Proyectos de 3º y 4º año de secundaria'
