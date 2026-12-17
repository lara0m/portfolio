import Image from 'next/image'
import type { Project } from '../data/projects'

export default function ProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article className="project-card">
      <div className="project-card__index">{String(index + 1).padStart(2, '0')}</div>
      <div className="project-card__visual">
        {project.image ? (
          <Image src={project.image} alt="" fill sizes="(max-width: 680px) 100vw, 50vw" />
        ) : (
          <pre aria-hidden="true">{`{\n  project: "${project.id}",\n  status: "shipped"\n}`}</pre>
        )}
        <span className="project-card__category">{project.category}</span>
      </div>
      <div className="project-card__body">
        <div className="project-card__heading">
          <div>
            <p className="project-card__meta">{project.meta}</p>
            <h2>{project.title}</h2>
          </div>
          {project.featured && <span className="project-card__featured">FEATURED</span>}
        </div>
        <p className="project-card__description">{project.description}</p>
        <div className="project-card__footer">
          <ul className="project-card__techs" aria-label="Tecnologías">
            {project.techs.map((tech) => <li key={tech}>{tech}</li>)}
          </ul>
          <div className="project-card__links">
            {project.links.map((link) => (
              <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </article>
  )
}
