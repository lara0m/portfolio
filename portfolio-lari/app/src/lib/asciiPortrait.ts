export const ASCII_RAMP = ' .,:;i1tfLCG08@'

// Shared with the portrait <img> so the glyph grid samples the exact framing shown underneath.
export const PORTRAIT_FRAME = { x: 0.5, y: 0.12 } as const

export type AsciiGrid = {
  cols: number
  rows: number
  cellW: number
  cellH: number
  font: string
}

type Glow = { color: string; blur: number }

export function measureGrid(width: number, height: number, fontFamily: string): AsciiGrid {
  const fontSize = Math.max(8, Math.min(11, width / 34))
  const font = `400 ${fontSize}px ${fontFamily}`
  let cellW = fontSize * 0.6
  const probe = document.createElement('canvas').getContext('2d')
  if (probe) {
    probe.font = font
    cellW = probe.measureText('0').width || cellW
  }
  const cellH = fontSize * 1.08
  return {
    cols: Math.max(1, Math.ceil(width / cellW)),
    rows: Math.max(1, Math.ceil(height / cellH)),
    cellW,
    cellH,
    font,
  }
}

export function sampleGlyphs(
  image: HTMLImageElement,
  width: number,
  height: number,
  grid: AsciiGrid,
): Uint8Array {
  const glyphs = new Uint8Array(grid.cols * grid.rows)
  if (!image.naturalWidth || !image.naturalHeight) return glyphs

  const sample = document.createElement('canvas')
  sample.width = grid.cols
  sample.height = grid.rows
  const context = sample.getContext('2d', { willReadFrequently: true })
  if (!context) return glyphs

  // Mirrors object-fit: cover + object-position from PORTRAIT_FRAME, scaled so one
  // sample pixel covers exactly one glyph cell.
  const cover = Math.max(width / image.naturalWidth, height / image.naturalHeight)
  const drawWidth = image.naturalWidth * cover
  const drawHeight = image.naturalHeight * cover
  const offsetX = (width - drawWidth) * PORTRAIT_FRAME.x
  const offsetY = (height - drawHeight) * PORTRAIT_FRAME.y

  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'
  context.setTransform(1 / grid.cellW, 0, 0, 1 / grid.cellH, 0, 0)
  context.drawImage(image, offsetX, offsetY, drawWidth, drawHeight)

  const { data } = context.getImageData(0, 0, grid.cols, grid.rows)
  const maxGlyph = ASCII_RAMP.length - 1
  for (let index = 0; index < glyphs.length; index += 1) {
    const offset = index * 4
    const coverage = data[offset + 3] / 255
    if (coverage < 0.06) continue
    const luminance = (data[offset] * 0.299 + data[offset + 1] * 0.587 + data[offset + 2] * 0.114) / 255
    // The portrait is mostly black clothing cut out of a transparent background: keep a
    // floor of ink so the silhouette reads, then lift midtones towards the face highlights.
    const density = coverage * (0.13 + 0.56 * Math.pow(luminance, 0.6))
    const glyph = Math.round(density * maxGlyph)
    if (glyph > 0) glyphs[index] = glyph
  }
  return glyphs
}

export function buildGlyphLayer(
  grid: AsciiGrid,
  glyphs: Uint8Array,
  pixelWidth: number,
  pixelHeight: number,
  scale: number,
  color: string,
  glow?: Glow,
): HTMLCanvasElement {
  const layer = document.createElement('canvas')
  layer.width = pixelWidth
  layer.height = pixelHeight
  const context = layer.getContext('2d')
  if (!context) return layer

  context.setTransform(scale, 0, 0, scale, 0, 0)
  context.font = grid.font
  context.fontKerning = 'none'
  context.textBaseline = 'top'
  context.fillStyle = color
  if (glow) {
    context.shadowColor = glow.color
    context.shadowBlur = glow.blur
  }

  for (let row = 0; row < grid.rows; row += 1) {
    const rowStart = row * grid.cols
    let line = ''
    let inked = false
    for (let col = 0; col < grid.cols; col += 1) {
      const glyph = glyphs[rowStart + col]
      line += ASCII_RAMP[glyph]
      if (glyph) inked = true
    }
    if (inked) context.fillText(line.trimEnd(), 0, row * grid.cellH)
  }
  return layer
}
