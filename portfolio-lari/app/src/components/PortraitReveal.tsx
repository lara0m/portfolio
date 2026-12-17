'use client'

import Image from 'next/image'
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'

const ASCII_CHARACTERS = ' .,:;i1tfLCG08@'
const PORTRAIT_SRC = '/hello-retrato.svg'

export default function PortraitReveal() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [isPinned, setIsPinned] = useState(false)
  const [progress, setProgress] = useState(0)
  const isAsciiVisible = isHovered || isPinned

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const image = new window.Image()
    image.crossOrigin = 'anonymous'
    let disposed = false

    const render = () => {
      if (disposed || !image.complete || !image.naturalWidth) return

      const { width, height } = canvas.getBoundingClientRect()
      if (!width || !height) return

      const fontSize = Math.max(7, Math.min(11, width / 34))
      const cellWidth = fontSize * 0.62
      const lineHeight = fontSize * 1.12
      const columns = Math.max(1, Math.floor(width / cellWidth))
      const rows = Math.max(1, Math.floor(height / lineHeight))
      const sample = document.createElement('canvas')
      sample.width = columns
      sample.height = rows
      const sampleContext = sample.getContext('2d', { willReadFrequently: true })
      if (!sampleContext) return

      const coverScale = Math.max(columns / image.naturalWidth, rows / image.naturalHeight)
      const imageWidth = image.naturalWidth * coverScale
      const imageHeight = image.naturalHeight * coverScale
      const imageOffsetX = (columns - imageWidth) / 2
      const imageOffsetY = (rows - imageHeight) * 0.12
      sampleContext.drawImage(image, imageOffsetX, imageOffsetY, imageWidth, imageHeight)
      const pixels = sampleContext.getImageData(0, 0, columns, rows).data
      const scale = window.devicePixelRatio || 1
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      context.setTransform(scale, 0, 0, scale, 0, 0)
      context.clearRect(0, 0, width, height)
      context.fillStyle = getComputedStyle(canvas).getPropertyValue('--lime').trim() || '#cbff43'
      context.font = `${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`
      context.textBaseline = 'top'

      for (let row = 0; row < rows; row += 1) {
        let line = ''
        for (let column = 0; column < columns; column += 1) {
          const offset = (row * columns + column) * 4
          const luminance = (pixels[offset] * 0.299 + pixels[offset + 1] * 0.587 + pixels[offset + 2] * 0.114) / 255
          const character = Math.floor(luminance * (ASCII_CHARACTERS.length - 1))
          line += ASCII_CHARACTERS[character]
        }
        context.fillText(line, 0, row * lineHeight)
      }
    }

    image.addEventListener('load', render)
    image.src = PORTRAIT_SRC
    const observer = new ResizeObserver(render)
    observer.observe(canvas)

    return () => {
      disposed = true
      observer.disconnect()
      image.removeEventListener('load', render)
    }
  }, [])

  const updateProgress = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'touch') return
    const bounds = event.currentTarget.getBoundingClientRect()
    setProgress(Math.max(0, Math.min(100, Math.round(((event.clientX - bounds.left) / bounds.width) * 100))))
  }

  return (
    <button
      className="portrait-reveal"
      type="button"
      aria-label="Retrato de Lara en la piscina; activa para revelar o fijar la animación ASCII"
      aria-pressed={isPinned}
      data-ascii-visible={isAsciiVisible}
      style={{ '--ascii-progress': `${isPinned ? 100 : progress}%` } as CSSProperties}
      onPointerEnter={(event) => {
        if (event.pointerType !== 'touch') setIsHovered(true)
      }}
      onPointerMove={updateProgress}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') setIsHovered(false)
      }}
      onClick={() => setIsPinned((current) => !current)}
    >
      <Image
        className="portrait-reveal__photo"
        src={PORTRAIT_SRC}
        alt=""
        fill
        sizes="100vw"
        preload
        unoptimized
      />
      <canvas className="portrait-reveal__ascii" ref={canvasRef} aria-hidden="true" />
      <span className="portrait-reveal__hint" aria-hidden="true">
        {isPinned ? 'VISTA ASCII FIJADA · TOCÁ PARA VOLVER' : 'DESLIZÁ PARA VER ASCII'}
      </span>
    </button>
  )
}
