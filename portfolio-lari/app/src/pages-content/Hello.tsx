import type { PortfolioProfile } from '../data/projects'
import Footer from '../components/Footer'

const ASCII_DESK = String.raw`      .----------------------------------.
      |  lara@workstation: ~/portfolio   |
      |----------------------------------|
      |  > build things                  |
      |  > solve real problems           |
      |  > learn by shipping             |
      |                                  |
      |      _____________               |
      |     /            /|              |
      |    /____________/ |              |
      |    |  >_       |  |              |
      |    |___________| /               |
      |    (___________)/                |
      '----------------------------------'`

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

          <figure className="ascii-card">
            <figcaption className="ascii-card__bar">
              <span><i /> <i /> <i /></span>
              <span>terminal — 80×24</span>
              <span>TXT</span>
            </figcaption>
            <pre aria-label="Ilustración ASCII de una estación de trabajo">
              <code>{ASCII_DESK}</code>
            </pre>
            <div className="ascii-card__meta">
              <span>FIG. 01 / DEV DESK</span>
              <span>01001010</span>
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
