import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Kickbord | A new way to win customers',
  description: 'Know who they are. Understand what they want. Reach them where they are.',
  robots: { index: false, follow: false },
}

export default function PresentationLayout({ children }: { children: React.ReactNode }) {
  return children
}
