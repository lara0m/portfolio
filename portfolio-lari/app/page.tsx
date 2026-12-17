import { notFound } from 'next/navigation'
import { getPortfolioContent } from './src/cms'
import PortfolioApp from './src/components/PortfolioApp'

export default async function Home() {
  const { profile, projects } = await getPortfolioContent()
  if (!profile) notFound()

  return <PortfolioApp profile={profile} projects={projects} />
}
