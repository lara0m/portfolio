import type { PortfolioProfile } from '../data/projects'
import { FaLinkedinIn, FaGithub } from 'react-icons/fa'
import { MailIcon, PhoneIcon } from './Icons'

export default function Footer({ profile }: { profile: PortfolioProfile }) {
  return (
    <footer className="foot">
      <span className="foot__title">HABLEMOS</span>
      <div className="foot__group">
        <a className="foot__item" href={`mailto:${profile.email}`} aria-label={`Enviar correo a ${profile.email}`}>
          <MailIcon /> <span>{profile.email}</span>
        </a>
        <a className="foot__item" href={`tel:${profile.phone.replaceAll(' ', '')}`} aria-label={`Llamar a ${profile.phone}`}>
          <PhoneIcon /> <span>{profile.phone}</span>
        </a>
      </div>
      <div className="foot__group foot__group--social">
        <a className="foot__item" href={profile.linkedin} target="_blank" rel="noreferrer">
          <FaLinkedinIn /> <span>{profile.linkedinLabel}</span>
        </a>
        <a className="foot__item foot__item--github" href={profile.github} target="_blank" rel="noreferrer">
          <FaGithub /> <span>{profile.githubLabel}</span>
        </a>
      </div>
    </footer>
  )
}
