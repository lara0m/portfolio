'use client'

import { useMemo, useState } from 'react'
import type { Project } from '../data/projects'
import ProjectCard from '../components/ProjectCard'
import { TECH_ICONS } from '../components/TechIcons'

export default function Proyectos({ projects }: { projects: Project[] }) {
  const [selected, setSelected] = useState<string[]>([])
  const technologies = useMemo(
    () => [...new Set(projects.flatMap((project) => project.techs))].sort(),
    [projects],
  )
  const visibleProjects = projects.filter(
    (project) => selected.length === 0 || project.techs.some((tech) => selected.includes(tech)),
  )
  const toggle = (tech: string) =>
    setSelected((current) => current.includes(tech)
      ? current.filter((item) => item !== tech)
      : [...current, tech])

  return (
    <section className="projects-page">
      <div className="section-heading section-heading--projects">
        <p className="section-heading__eyebrow">02 / TRABAJO SELECCIONADO</p>
        <h1>Proyectos<span>.</span></h1>
        <p className="section-heading__note">ideas convertidas en cosas que funcionan</p>
      </div>

      <div className="project-toolbar" aria-label="Filtrar proyectos por tecnología">
        <span className="project-toolbar__label">FILTRAR STACK</span>
        <button
          className={'filter-chip' + (selected.length === 0 ? ' filter-chip--active' : '')}
          onClick={() => setSelected([])}
          aria-pressed={selected.length === 0}
        >
          todos <span>{projects.length}</span>
        </button>
        {technologies.map((tech) => {
          const Icon = TECH_ICONS[tech]
          const count = projects.filter((project) => project.techs.includes(tech)).length
          const isActive = selected.includes(tech)
          return (
            <button
              key={tech}
              className={'filter-chip' + (isActive ? ' filter-chip--active' : '')}
              onClick={() => toggle(tech)}
              aria-pressed={isActive}
            >
              {Icon && <Icon aria-hidden="true" />}
              {tech} <span>{count}</span>
            </button>
          )
        })}
      </div>

      <div className="project-list">
        {visibleProjects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
        {visibleProjects.length === 0 && (
          <p className="project-empty">No hay proyectos con esa combinación de tecnologías.</p>
        )}
      </div>
      <p className="projects-page__count">{String(visibleProjects.length).padStart(2, '0')} proyectos visibles</p>
    </section>
  )
}
