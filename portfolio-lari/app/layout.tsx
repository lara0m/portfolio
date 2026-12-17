import './globals.css'
import { IBM_Plex_Mono } from 'next/font/google'
import type { Metadata, Viewport } from 'next'

const plex = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-plex',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Lara Muiña — Developer portfolio',
  description: 'Portfolio de Lara Muiña: proyectos, desarrollo back-end, web, redes y seguridad.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0F172B',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`bg-background ${plex.variable}`}>
      <body>{children}</body>
    </html>
  )
}
