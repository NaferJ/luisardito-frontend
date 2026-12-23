import type { Metadata } from 'next'

// Admin screens hold private store data and must never be indexed, even if a
// crawler somehow reaches them before the auth redirect.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children
}
