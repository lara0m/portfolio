'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  AnimationEvent,
  CSSProperties,
  PointerEvent as ReactPointerEvent,
} from 'react'
import { useInView, prefersReducedMotion } from '../hooks/useInView'
import { recorrido } from '../data/loubre'
import Reveal from './Reveal'

// Acepta las fotos como texto ('/ruta.jpg') o como objeto ({ src: '/ruta.jpg' })
const toSrc = (p: string | { src: string }) => (typeof p === 'string' ? p : p.src)
const pad = (n: number) => String(n).padStart(2, '0')

// Rollo de película dibujado en vector (se puede reemplazar por tu imagen)
function CanisterSvg() {
  return (
    <svg viewBox="0 0 100 200" aria-hidden="true">
      <defs>
        <linearGradient id="canBody" x1="0" x2="1">
          <stop offset="0" stopColor="#e6d067" />
          <stop offset="0.55" stopColor="#fdf27e" />
          <stop offset="1" stopColor="#f2e07a" />
        </linearGradient>
      </defs>
      <rect x="33" y="0" width="34" height="22" rx="2" fill="#4a0f1c" />
      <rect x="0" y="20" width="100" height="14" rx="3" fill="#6b1f2e" />
      <rect x="3" y="34" width="94" height="136" fill="url(#canBody)" />
      <rect x="72" y="34" width="9" height="136" fill="#6b1f2e" />
      <rect x="81" y="34" width="3" height="136" fill="#4a0f1c" opacity="0.5" />
      <rect x="0" y="168" width="100" height="14" rx="3" fill="#6b1f2e" />
      <ellipse cx="50" cy="184" rx="50" ry="8" fill="#6b1f2e" />
    </svg>
  )
}

function Arrow({ dir }: { dir: 'l' | 'r' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d={dir === 'l' ? 'M15 5 L8 12 L15 19' : 'M9 5 L16 12 L9 19'} />
    </svg>
  )
}

export default function Recorrido() {
  const { ref, inView } = useInView<HTMLDivElement>(0.45)
  const { eyebrow, title, sub, canister } = recorrido
  const photos = (recorrido.photos as (string | { src: string })[]).map(toSrc)
  const total = photos.length

  const scrollerRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; left: number } | null>(null)
  const [ready, setReady] = useState(false) // true cuando el rollo terminó de desenrollarse
  const [dragging, setDragging] = useState(false)
  const [pos, setPos] = useState({ atStart: true, atEnd: false, seen: 1, left: 0, width: 100 })

  // Mide dónde está el scroll para la barra, el contador y las flechas
  const measure = useCallback(() => {
    const el = scrollerRef.current
    if (!el || el.scrollWidth === 0) return
    const max = el.scrollWidth - el.clientWidth
    const seen = Math.round(((el.scrollLeft + el.clientWidth) / el.scrollWidth) * total)
    setPos({
      atStart: el.scrollLeft <= 2,
      atEnd: el.scrollLeft >= max - 2,
      seen: Math.min(total, Math.max(1, seen)),
      left: (el.scrollLeft / el.scrollWidth) * 100,
      width: (el.clientWidth / el.scrollWidth) * 100,
    })
  }, [total])

  // Con "reducir movimiento" no hay animación, así que está listo de entrada
  useEffect(() => {
    if (inView && prefersReducedMotion()) setReady(true)
  }, [inView])

  // Escucha el scroll una vez que el rollo está abierto
  useEffect(() => {
    if (!ready) return
    const el = scrollerRef.current
    if (!el) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        measure()
      })
    }
    measure()
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [ready, measure])

  // Cada foto se revela (sepia → color) cuando entra en pantalla
  useEffect(() => {
    if (!ready) return
    const root = scrollerRef.current
    if (!root) return
    const frames = Array.from(root.querySelectorAll<HTMLElement>('.frame'))

    if (prefersReducedMotion()) {
      frames.forEach((f) => f.classList.add('frame--on'))
      return
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('frame--on')
            io.unobserve(e.target)
          }
        }),
      { root, threshold: 0.35 }
    )
    frames.forEach((f) => io.observe(f))
    return () => io.disconnect()
  }, [ready])

  // El rollo termina de abrirse cuando termina la animación de la propia tira
  const onStripEnd = (e: AnimationEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) setReady(true)
  }

  // Arrastrar con el mouse
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = scrollerRef.current
    if (!ready || !el || e.pointerType !== 'mouse' || e.button !== 0) return
    drag.current = { x: e.clientX, left: el.scrollLeft }
    el.setPointerCapture(e.pointerId)
    setDragging(true)
  }
  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = scrollerRef.current
    if (!drag.current || !el) return
    el.scrollLeft = drag.current.left - (e.clientX - drag.current.x)
  }
  const endDrag = () => {
    drag.current = null
    setDragging(false)
  }

  // Flechas
  const nudge = (dir: 1 | -1) => {
    const el = scrollerRef.current
    el?.scrollBy({
      left: dir * el.clientWidth * 0.8,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }

  return (
    <section id="recorrido" className="rec">
      <Reveal className="rec__head">
        <p className="rec__eyebrow">{eyebrow}</p>
        <h2 className="rec__title">{title}</h2>
        <p className="rec__sub">{sub}</p>
      </Reveal>

      <div
        ref={ref}
        className={'reel' + (inView ? ' reel--in' : '') + (ready ? ' reel--ready' : '')}
      >
        <div className="reel__rig">
          {/* La tira sale por la ranura del rollo */}
          <div className="reel__strip" onAnimationEnd={onStripEnd}>
            <div
              ref={scrollerRef}
              className={'reel__scroller' + (dragging ? ' reel__scroller--drag' : '')}
              tabIndex={ready ? 0 : -1}
              role="region"
              aria-label="Rollo de fotos, deslizá hacia la derecha para ver más"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onLostPointerCapture={endDrag}
            >
              <div className="reel__track">
                {photos.map((src, i) => (
                  <figure
                    className="frame"
                    key={src}
                    style={{ '--dly': `${(i % 6) * 0.1}s` } as CSSProperties}
                  >
                    <img
                      src={src}
                      alt={`Cuadro ${i + 1} de mi recorrido`}
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                    />
                  </figure>
                ))}
              </div>
            </div>
          </div>

          <div className="reel__can">
            {canister ? <img src={canister} alt="" draggable={false} /> : <CanisterSvg />}
          </div>
        </div>

        {/* Controles: flechas, barra de posición y contador */}
        <div className="reel__ctrl" aria-hidden={!ready}>
          <button
            type="button"
            className="reel__btn"
            aria-label="Fotos anteriores"
            disabled={!ready || pos.atStart}
            onClick={() => nudge(-1)}
          >
            <Arrow dir="l" />
          </button>
          <button
            type="button"
            className="reel__btn"
            aria-label="Fotos siguientes"
            disabled={!ready || pos.atEnd}
            onClick={() => nudge(1)}
          >
            <Arrow dir="r" />
          </button>

          <div className="reel__bar">
            <i style={{ left: `${pos.left}%`, width: `${pos.width}%` }} />
          </div>

          <span className="reel__count">
            <b>{pad(pos.seen)}</b> / {pad(total)}
          </span>
          <span className={'reel__hint' + (pos.atStart ? '' : ' reel__hint--off')}>
            arrastrá para ver más →
          </span>
        </div>
      </div>
    </section>
  )
}