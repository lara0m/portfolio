'use client'

import { useState } from 'react'
import type { PortfolioProfile, Project } from '../data/projects'
import Header from './Header'
import Hello from '../pages-content/Hello'
import MiPerfil from '../pages-content/MiPerfil'
import Proyectos from '../pages-content/Proyectos'
import Intereses from '../pages-content/Intereses'

const TABS = [
  { id: 'hello', label: 'inicio' },
  { id: 'perfil', label: 'perfil' },
  { id: 'proyectos', label: 'proyectos' },
  { id: 'intereses', label: 'intereses' },
]

export default function PortfolioApp({
  profile,
  projects,
}: {
  profile: PortfolioProfile
  projects: Project[]
}) {
  const [active, setActive] = useState('hello')
  const [isDark, setIsDark] = useState(false)

  return (
    <div className="app" data-theme={isDark ? 'dark' : 'light'}>
      <Header
        tabs={TABS}
        active={active}
        onChange={setActive}
        name={profile.name}
        isDark={isDark}
        onToggleTheme={() => setIsDark((current) => !current)}
      />
      <main className="main">
        <div className="page" key={active}>
          {active === 'hello' && (
            <Hello profile={profile} onEnter={() => setActive('perfil')} />
          )}
          {active === 'perfil' && <MiPerfil profile={profile} />}
          {active === 'proyectos' && <Proyectos projects={projects} />}
          {active === 'intereses' && <Intereses profile={profile} />}
        </div>
      </main>
    </div>
  )
}
