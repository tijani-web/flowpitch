// components/PageWrapper.tsx
import Navbar from './Navbar'
import Footer from './Footer'

export default function PageWrapper({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={`min-h-screen bg-gradient-to-br from-background via-background to-primary/5 ${className}`}>
      <Navbar />
      <main>{children}</main>
      <Footer />
    </div>
  )
}