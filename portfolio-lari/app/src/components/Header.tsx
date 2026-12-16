'use client'

type HeaderProps = {
  tabs: { id: string; label: string }[]
  active: string
  name: string
  onChange: (id: string) => void
}

export default function Header({ tabs, active, name, onChange }: HeaderProps) {
  return (
    <header className="header">
      <a className="header__name" href="#inicio" onClick={(event) => {
        event.preventDefault()
        onChange('hello')
      }} aria-label={`${name}, ir al inicio`}>
        <span className="header__prompt">~/</span> {name.toLowerCase()}
      </a>
      <nav className="tabs" aria-label="Navegación principal">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={'tab' + (tab.id === active ? ' tab--active' : '')}
            onClick={() => onChange(tab.id)}
            aria-current={tab.id === active ? 'page' : undefined}
          >
            <span className="tab__prefix">./</span>
            {tab.label}
          </button>
        ))}
      </nav>
      <span className="header__build"><i /> portfolio_v1.0</span>
    </header>
  )
}
