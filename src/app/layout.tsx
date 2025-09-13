import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'GovErase - Government Data Wiping Platform',
  description: 'Secure government IT asset data wiping and certification platform',
  manifest: '/manifest.json',
  icons: {
    icon: '/next.svg',
  },
}

export const viewport: Viewport = {
  width: 'device-width', 
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#1e40af',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}