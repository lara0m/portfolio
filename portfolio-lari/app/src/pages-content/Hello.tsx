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
    <div className="hello-page">
      <section className="portrait-opening" aria-label="Retrato interactivo de Lara">
        <PortraitReveal />
        <span className="portrait-opening__scroll" aria-hidden="true">
          Deslizá para comenzar <i>↓</i>
        </span>
      </section>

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
              <h1 className="intro__name">{profile.name}</h1>
              <p className="intro__summary">{profile.introSummary}</p>
              <div className="intro__actions">
                <button className="intro__btn" onClick={onEnter}>
                  Conocé mi recorrido <span aria-hidden="true">↗</span>
                </button>
                <a className="intro__text-link" href={profile.github} target="_blank" rel="noreferrer">
                  GitHub <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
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
    </div>
  )
}
