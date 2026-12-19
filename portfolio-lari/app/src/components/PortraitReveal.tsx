'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import {
  PORTRAIT_FRAME,
  buildGlyphLayer,
  measureGrid,
  sampleGlyphs,
  type AsciiGrid,
} from '../lib/asciiPortrait'

const PORTRAIT_SRC = '/hello-retrato.svg'
const GROW_MS = 95
const DISSOLVE_MS = 880
const COOL_MS = 520
const TRAIL_HOLD_MS = 1000
const HOT_GLYPH = '#f8ffe6'

type RevealScene = {
  grid: AsciiGrid
  glyphs: Uint8Array
  reveal: Float32Array
  target: Float32Array
  hot: Float32Array
  mask: HTMLCanvasElement
  maskContext: CanvasRenderingContext2D
  maskData: ImageData
  hotMask: HTMLCanvasElement
  hotMaskContext: CanvasRenderingContext2D
  hotMaskData: ImageData
  fullLayer: HTMLCanvasElement
  hotLayer: HTMLCanvasElement
  scratch: HTMLCanvasElement
  scratchContext: CanvasRenderingContext2D
  dpr: number
  brushRadius: number
}

type PortraitApi = {
  enter: (clientX: number, clientY: number) => void
  move: (clientX: number, clientY: number) => void
  leave: () => void
  setPinned: (pinned: boolean) => void
}

export default function PortraitReveal() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const apiRef = useRef<PortraitApi | null>(null)
  const [isPinned, setIsPinned] = useState(false)
  const [isAsciiVisible, setIsAsciiVisible] = useState(false)
  const [isCoarsePointer, setIsCoarsePointer] = useState(false)

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)')
    const noHover = window.matchMedia('(hover: none)')
    const sync = () =>
      setIsCoarsePointer(coarse.matches || (noHover.matches && navigator.maxTouchPoints > 0))
    sync()
    coarse.addEventListener('change', sync)
    noHover.addEventListener('change', sync)
    return () => {
      coarse.removeEventListener('change', sync)
      noHover.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    const canvasNode = canvasRef.current
    const hostNode = canvasNode?.parentElement as HTMLButtonElement | null
    if (!canvasNode || !hostNode) return
    const canvas = canvasNode
    const host = hostNode
    const rawContext = canvas.getContext('2d')
    if (!rawContext) return
    const context: CanvasRenderingContext2D = rawContext

    let disposed = false
    let rafId = 0
    let lastFrame = 0
    let scene: RevealScene | null = null
    let fadeAt = Number.POSITIVE_INFINITY
    let lastPoint: { x: number; y: number } | null = null
    let showsInk = false
    let hotDrawn = false
    let imageReady = false
    let fontsReady = false
    let pinned = false
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const image = new window.Image()
    image.crossOrigin = 'anonymous'

    function draw(withHot: boolean) {
      if (!scene) return
      const s = scene
      const maskWidth = s.grid.cols * s.grid.cellW * s.dpr
      const maskHeight = s.grid.rows * s.grid.cellH * s.dpr

      context.setTransform(1, 0, 0, 1, 0, 0)
      context.globalCompositeOperation = 'source-over'
      context.imageSmoothingEnabled = true
      context.clearRect(0, 0, canvas.width, canvas.height)
      context.drawImage(s.fullLayer, 0, 0)
      context.globalCompositeOperation = 'destination-in'
      context.drawImage(s.mask, 0, 0, s.grid.cols, s.grid.rows, 0, 0, maskWidth, maskHeight)

      if (withHot) {
        s.scratchContext.setTransform(1, 0, 0, 1, 0, 0)
        s.scratchContext.globalCompositeOperation = 'source-over'
        s.scratchContext.clearRect(0, 0, s.scratch.width, s.scratch.height)
        s.scratchContext.drawImage(s.hotLayer, 0, 0)
        s.scratchContext.globalCompositeOperation = 'destination-in'
        s.scratchContext.drawImage(s.hotMask, 0, 0, s.grid.cols, s.grid.rows, 0, 0, maskWidth, maskHeight)
        context.globalCompositeOperation = 'lighter'
        context.drawImage(s.scratch, 0, 0)
      }
      context.globalCompositeOperation = 'source-over'
    }

    function tick(now: number) {
      rafId = 0
      if (disposed || !scene) return
      const s = scene
      const dt = lastFrame ? Math.min(50, now - lastFrame) : 16
      lastFrame = now
      if (!pinned && now >= fadeAt) s.target.fill(0)
      const growStep = reducedMotion ? 1 : dt / GROW_MS
      const shrinkStep = reducedMotion ? 1 : dt / DISSOLVE_MS
      const coolStep = reducedMotion ? 1 : dt / COOL_MS
      let animating = false
      let hasInk = false
      let hasHot = false

      for (let index = 0; index < s.reveal.length; index += 1) {
        const goal = s.target[index]
        let value = s.reveal[index]
        if (value < goal) {
          value = Math.min(goal, value + growStep)
          animating = true
        } else if (value > goal) {
          value = Math.max(goal, value - shrinkStep)
          animating = true
        }
        s.reveal[index] = value
        if (value > 0.012) hasInk = true

        let heat = s.hot[index]
        if (heat > 0) {
          heat = Math.max(0, heat - coolStep)
          s.hot[index] = heat
          animating = true
        }
        const alphaOffset = index * 4 + 3
        s.maskData.data[alphaOffset] = value > 0.004 ? Math.round(value * 255) : 0
        const heatAlpha = heat > 0 && value > 0.004 ? Math.round(Math.min(heat, value) * 255) : 0
        if (heatAlpha > 0) hasHot = true
        s.hotMaskData.data[alphaOffset] = heatAlpha
      }

      s.maskContext.putImageData(s.maskData, 0, 0)
      if (hasHot || hotDrawn) s.hotMaskContext.putImageData(s.hotMaskData, 0, 0)
      hotDrawn = hasHot
      draw(hasHot)

      if (hasInk !== showsInk) {
        showsInk = hasInk
        setIsAsciiVisible(hasInk)
      }
      if (animating || (!pinned && hasInk && fadeAt !== Number.POSITIVE_INFINITY)) schedule()
    }

    function schedule() {
      if (!rafId && !disposed) rafId = window.requestAnimationFrame(tick)
    }

    function stamp(px: number, py: number) {
      if (!scene) return
      const s = scene
      const { grid, glyphs, target, hot } = s
      const radius = s.brushRadius
      const hotRadius = radius * 0.52
      const colStart = Math.max(0, Math.floor((px - radius) / grid.cellW))
      const colEnd = Math.min(grid.cols - 1, Math.floor((px + radius) / grid.cellW))
      const rowStart = Math.max(0, Math.floor((py - radius) / grid.cellH))
      const rowEnd = Math.min(grid.rows - 1, Math.floor((py + radius) / grid.cellH))

      for (let row = rowStart; row <= rowEnd; row += 1) {
        const dy = (row + 0.5) * grid.cellH - py
        for (let col = colStart; col <= colEnd; col += 1) {
          const index = row * grid.cols + col
          if (!glyphs[index]) continue
          const dx = (col + 0.5) * grid.cellW - px
          const distance = Math.sqrt(dx * dx + dy * dy)
          if (distance > radius) continue
          const edge = 1 - distance / radius
          const feather = edge * edge * (3 - 2 * edge)
          const ink = 0.3 + 0.7 * feather
          if (ink > target[index]) target[index] = ink
          if (reducedMotion) continue
          const heat = distance < hotRadius
            ? 1 - (distance / hotRadius) * 0.5
            : 0.5 * Math.max(0, 1 - (distance - hotRadius) / (radius - hotRadius))
          if (heat > hot[index]) hot[index] = heat
        }
      }
    }

    function paintTo(clientX: number, clientY: number) {
      if (!scene) return
      const bounds = host.getBoundingClientRect()
      const x = Math.max(0, Math.min(bounds.width, clientX - bounds.left))
      const y = Math.max(0, Math.min(bounds.height, clientY - bounds.top))
      const from = lastPoint ?? { x, y }
      const dx = x - from.x
      const dy = y - from.y
      const steps = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dy * dy) / (scene.brushRadius * 0.32)))
      for (let step = 1; step <= steps; step += 1) {
        stamp(from.x + (dx * step) / steps, from.y + (dy * step) / steps)
      }
      lastPoint = { x, y }
      fadeAt = performance.now() + TRAIL_HOLD_MS
      schedule()
    }

    function rebuild() {
      if (disposed || !imageReady || !fontsReady) return
      const bounds = host.getBoundingClientRect()
      const width = Math.round(bounds.width)
      const height = Math.round(bounds.height)
      if (width < 2 || height < 2) return

      const styles = window.getComputedStyle(host)
      const grid = measureGrid(width, height, styles.fontFamily || 'monospace')
      const glyphs = sampleGlyphs(image, width, height, grid)
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      const pixelWidth = Math.max(1, Math.round(width * dpr))
      const pixelHeight = Math.max(1, Math.round(height * dpr))
      const lime = styles.getPropertyValue('--lime').trim() || '#cbff43'

      canvas.width = pixelWidth
      canvas.height = pixelHeight

      const mask = document.createElement('canvas')
      mask.width = grid.cols
      mask.height = grid.rows
      const hotMask = document.createElement('canvas')
      hotMask.width = grid.cols
      hotMask.height = grid.rows
      const scratch = document.createElement('canvas')
      scratch.width = pixelWidth
      scratch.height = pixelHeight
      const maskContext = mask.getContext('2d')
      const hotMaskContext = hotMask.getContext('2d')
      const scratchContext = scratch.getContext('2d')
      if (!maskContext || !hotMaskContext || !scratchContext) return

      const count = grid.cols * grid.rows
      const target = new Float32Array(count)
      const reveal = new Float32Array(count)
      if (pinned) {
        target.fill(1)
        reveal.fill(1)
      }

      const nextScene: RevealScene = {
        grid,
        glyphs,
        reveal,
        target,
        hot: new Float32Array(count),
        mask,
        maskContext,
        maskData: maskContext.createImageData(grid.cols, grid.rows),
        hotMask,
        hotMaskContext,
        hotMaskData: hotMaskContext.createImageData(grid.cols, grid.rows),
        fullLayer: buildGlyphLayer(grid, glyphs, pixelWidth, pixelHeight, dpr, lime),
        hotLayer: buildGlyphLayer(grid, glyphs, pixelWidth, pixelHeight, dpr, HOT_GLYPH, {
          color: lime,
          blur: 7,
        }),
        scratch,
        scratchContext,
        dpr,
        brushRadius: Math.max(48, Math.min(110, Math.min(width, height) * 0.13)),
      }
      scene = nextScene
      lastFrame = 0
      hotDrawn = false
      if (!pinned && lastPoint) stamp(lastPoint.x, lastPoint.y)
      schedule()
    }

    const handleLoad = () => {
      imageReady = true
      rebuild()
    }
    const handleFonts = () => {
      fontsReady = true
      rebuild()
    }
    image.addEventListener('load', handleLoad)
    image.src = PORTRAIT_SRC

    const observer = new ResizeObserver(rebuild)
    observer.observe(host)

    if (document.fonts) {
      document.fonts.ready.then(handleFonts, handleFonts)
      document.fonts.addEventListener('loadingdone', handleFonts)
    } else {
      handleFonts()
    }

    apiRef.current = {
      enter: (clientX, clientY) => {
        lastPoint = null
        paintTo(clientX, clientY)
      },
      move: (clientX, clientY) => {
        paintTo(clientX, clientY)
      },
      leave: () => {
        lastPoint = null
        if (!pinned && scene) {
          fadeAt = performance.now() + TRAIL_HOLD_MS
          schedule()
        }
      },
      setPinned: (next) => {
        pinned = next
        if (!scene) return
        if (next) {
          scene.target.fill(1)
          fadeAt = Number.POSITIVE_INFINITY
        } else {
          fadeAt = performance.now()
        }
        schedule()
      },
    }

    return () => {
      disposed = true
      apiRef.current = null
      if (rafId) window.cancelAnimationFrame(rafId)
      observer.disconnect()
      image.removeEventListener('load', handleLoad)
      document.fonts?.removeEventListener('loadingdone', handleFonts)
      scene = null
    }
  }, [])

  return (
    <button
      className="portrait-reveal"
      type="button"
      aria-label="Retrato de Lara: deslizá el cursor para revelar el arte ASCII a tu paso y hacé clic para fijar o quitar la vista completa"
      aria-pressed={isPinned}
      data-ascii-visible={isAsciiVisible}
      onClick={() => {
        const next = !isPinned
        setIsPinned(next)
        apiRef.current?.setPinned(next)
      }}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') apiRef.current?.enter(event.clientX, event.clientY)
      }}
      onPointerMove={(event) => {
        if (event.pointerType !== 'touch') apiRef.current?.move(event.clientX, event.clientY)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') apiRef.current?.leave()
      }}
    >
      <Image
        className="portrait-reveal__photo"
        src={PORTRAIT_SRC}
        alt=""
        fill
        sizes="100vw"
        preload
        unoptimized
        style={{ objectPosition: `${PORTRAIT_FRAME.x * 100}% ${PORTRAIT_FRAME.y * 100}%` }}
      />
      <canvas className="portrait-reveal__ascii" ref={canvasRef} aria-hidden="true" />
      <span className="portrait-reveal__hint" aria-hidden="true">
        {isPinned
          ? 'VISTA ASCII FIJADA · TOCÁ PARA VOLVER'
          : isCoarsePointer
            ? 'TOCÁ PARA VER ASCII'
            : 'DESLIZÁ PARA VER ASCII'}
      </span>
    </button>
  )
}
