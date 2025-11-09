import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'BFF Application',
  description: 'BFF with Spring Boot and Next.js',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  )
}

