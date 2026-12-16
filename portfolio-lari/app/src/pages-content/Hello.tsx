import type { PortfolioProfile } from '../data/projects'
import Footer from '../components/Footer'
import PortraitReveal from '../components/PortraitReveal'


export default function Hello({
  profile,
  onEnter,
}: {
  profile: PortfolioProfile
  onEnter: () => void
}) {
  return (
    <section className="intro">
      <div className="intro__grid" aria-hidden="true" />
      <div className="intro__content">
        <div className="intro__eyebrow">
          <span className="intro__status"><i /> disponible para aprender y colaborar</span>
          <span className="intro__location">Buenos Aires, AR · 34°36&apos; S</span>
        </div>

        <div className="intro__hero">
          <div className="intro__copy">
            <p className="intro__kicker">{`// ${profile.role}`}</p>
            <h1 className="intro__name">Código que<br />hace sentido.</h1>
            <p className="intro__summary">
              Soy {profile.name}. Me interesa construir software útil, entender cómo funciona por dentro y mejorar una línea a la vez.
            </p>
            <div className="intro__actions">
              <button className="intro__btn" onClick={onEnter}>
                Conocé mi recorrido <span aria-hidden="true">↗</span>
              </button>
              <a className="intro__text-link" href={profile.github} target="_blank" rel="noreferrer">
                GitHub <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <figure className="ascii-card portrait-card">
            <figcaption className="ascii-card__bar">
              <span><i /> <i /> <i /></span>
              <span>retrato — Lara Muiña</span>
              <span>ASCII</span>
            </figcaption>
            <PortraitReveal />
            <div className="ascii-card__meta">
              <span>DESLIZÁ EL CURSOR PARA TRANSFORMAR</span>
              <span>IMG → TXT</span>
            </div>
          </figure>
        </div>

        <div className="intro__focus">
          <span className="intro__focus-label">ENFOQUE ACTUAL</span>
          <span>Back-end</span>
          <span>Desarrollo web</span>
          <span>Redes &amp; seguridad</span>
          <span className="intro__focus-note">aprendiendo, probando, iterando</span>
        </div>
      </div>
      <Footer profile={profile} />
    </section>
  )
}
