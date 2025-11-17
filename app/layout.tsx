import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Camera System Configurator',
  description: 'Interactive Ubiquiti Camera System Configuration Tool - Build your custom security system upgrade',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
