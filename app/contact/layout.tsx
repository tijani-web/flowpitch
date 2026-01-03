// app/contact/layout.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact Us - FlowPitch',
  description: 'Get in touch with the FlowPitch team.',
}

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}