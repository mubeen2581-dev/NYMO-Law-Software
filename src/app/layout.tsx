import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'NYMO Law – Legal Practice Management',
  description: 'Complete cloud-based legal practice management software for UK solicitors and law firms.',
  keywords: 'legal software, law firm management, case management, legal aid, solicitors',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
