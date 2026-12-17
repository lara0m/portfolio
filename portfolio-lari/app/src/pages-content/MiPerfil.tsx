import Image from 'next/image'
import type { PortfolioProfile } from '../data/projects'
import { MailIcon, PhoneIcon } from '../components/Icons'

export default function MiPerfil({ profile }: { profile: PortfolioProfile }) {
  return (
    <section className="about-page">
      <div className="section-heading">
        <p className="section-heading__eyebrow">01 / SOBRE MÍ</p>
        <h1>Detrás del<br /><span>teclado.</span></h1>
        <p className="section-heading__note">un poco de contexto, antes del código</p>
      </div>
      <div className="about-grid">
        <div className="about-photo-wrap">
          <Image className="about-photo" src="/mi-perfil.jpeg" alt="Lara Muiña" width={640} height={800} sizes="(max-width: 680px) 100vw, 40vw" />
          <span className="about-photo__caption">lara-muina.jpg · 2026</span>
        </div>
        <div className="about-copy">
          <p className="about-copy__role">{`<${profile.role} />`}</p>
          {profile.bio.map((paragraph, index) => (
            <p className="about-copy__paragraph" key={index}>{paragraph}</p>
          ))}
          <div className="about-contact">
            <a href={`mailto:${profile.email}`}><MailIcon /> {profile.email}</a>
            <a href={`tel:${profile.phone.replaceAll(' ', '')}`}><PhoneIcon /> {profile.phone}</a>
          </div>
        </div>
      </div>
    </section>
  )
}
