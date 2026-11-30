import type { Metadata, Viewport } from 'next'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Ippo — Japanese through immersion',
  description:
    'Learn Japanese through your own anime library with subtitle-aware vocabulary, study tools, and per-show progress.',
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f7f5f0',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
      {children}
      <Analytics />
    </body>
    </html>
  )
}
