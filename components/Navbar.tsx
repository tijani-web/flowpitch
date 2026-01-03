// components/Navbar.tsx - RESPONSIVE WITH MOBILE MENU
'use client'

import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { LogOut, Menu, X, Home, Compass, Folder } from 'lucide-react'
import { api } from '@/lib/api'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useState, useEffect } from 'react'

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const router = useRouter()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  // Handle scroll effect for navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false)
  }, [router])

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('flowpitch-token')
      if (token) {
        await api.auth.logout(token)
      }
      logout()
      router.push('/')
    } catch (error) {
      console.error('Logout failed:', error)
      logout()
      router.push('/')
    }
  }

  // Get user's first name safely
  const getUserFirstName = () => {
    if (!user?.name) return 'User'
    
    const nameParts = user.name.trim().split(/\s+/)
    if (nameParts[0] && nameParts[0].length > 0) {
      return nameParts[0]
    }
    return 'User'
  }

  // Get user avatar initial safely
  const getUserInitial = () => {
    if (!user?.name) return 'U'
    
    const firstName = getUserFirstName()
    const firstChar = firstName.charAt(0).toUpperCase()
    
    if (/[A-Za-z]/.test(firstChar)) {
      return firstChar
    }
    return 'U'
  }

  // Check if we have avatar URL
  const hasAvatarUrl = () => {
    return user?.avatar_url && 
           user.avatar_url.trim() !== '' && 
           (user.avatar_url.startsWith('http://') || 
            user.avatar_url.startsWith('https://') ||
            user.avatar_url.startsWith('/'))
  }

  return (
    <>
      <nav className={`sticky top-0 z-50 bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/60 transition-all duration-300 ${
        isScrolled ? 'border-b shadow-sm' : ''
      }`}>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
           <div className="flex items-center">
              <Link href="/" className="flex items-center hover:opacity-80 transition-opacity">
                <div className="relative h-8 w-32 sm:h-10 sm:w-40">
                  <Image
                    src="/logo.png"
                    alt="FlowPitch Logo"
                    fill
                    className="object-contain"
                    sizes="(max-width: 640px) 128px, 160px"
                    priority
                  />
                </div>
              </Link>
            </div>

            {/* Desktop Navigation - Authenticated */}
            {isAuthenticated ? (
              <>
                {/* Desktop Navigation Links  */}
                <div className="hidden md:flex items-center space-x-6">
                  <Link 
                    href="/dashboard" 
                    className="flex items-center space-x-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                  >
                    <Home className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Link>
                  <Link 
                    href="/explore" 
                    className="flex items-center space-x-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                  >
                    <Compass className="h-4 w-4" />
                    <span>Explore</span>
                  </Link>
                  <Link 
                    href="/projects" 
                    className="flex items-center space-x-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                  >
                    <Folder className="h-4 w-4" />
                    <span>My Projects</span>
                  </Link>
                </div>

                {/* Desktop User Menu */}
                <div className="hidden md:flex items-center space-x-4">
                  <span className="text-sm text-foreground/80 hidden lg:block">
                    Welcome, {getUserFirstName()}!
                  </span>
                  
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center">
                      <div 
                        className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center hover:opacity-80 transition-opacity overflow-hidden ring-2 ring-primary/10 hover:ring-primary/20"
                        title="Profile"
                      >
                        {hasAvatarUrl() ? (
                          <div className="relative w-full h-full">
                            <Image
                              src={user?.avatar_url!}
                              alt={user?.name || 'User avatar'}
                              fill
                              className="object-cover"
                              sizes="36px"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement
                                target.style.display = 'none'
                                const fallbackSpan = target.parentElement?.querySelector('.avatar-fallback')
                                if (fallbackSpan) {
                                  (fallbackSpan as HTMLElement).style.display = 'flex'
                                }
                              }}
                            />
                            <div className="avatar-fallback hidden w-full h-full items-center justify-center bg-gradient-to-br from-primary/20 to-primary/10">
                              <span className="text-primary font-semibold text-sm select-none">
                                {getUserInitial()}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-primary font-semibold text-sm select-none">
                            {getUserInitial()}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleLogout}
                      className="text-muted-foreground hover:text-foreground hover:bg-muted"
                      title="Logout"
                      aria-label="Logout"
                    >
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Mobile Menu Button - Authenticated */}
                <div className="flex md:hidden items-center space-x-3">
                  <div className="flex items-center">
                    <div 
                      className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center hover:opacity-80 transition-opacity overflow-hidden"
                     
                    >
                      {hasAvatarUrl() ? (
                        <div className="relative w-full h-full">
                          <Image
                            src={user?.avatar_url!}
                            alt={user?.name || 'User avatar'}
                            fill
                            className="object-cover"
                            sizes="32px"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement
                              target.style.display = 'none'
                              const fallbackSpan = target.parentElement?.querySelector('.avatar-fallback')
                              if (fallbackSpan) {
                                (fallbackSpan as HTMLElement).style.display = 'flex'
                              }
                            }}
                          />
                          <div className="avatar-fallback hidden w-full h-full items-center justify-center bg-gradient-to-br from-primary/20 to-primary/10">
                            <span className="text-primary font-semibold text-sm select-none">
                              {getUserInitial()}
                            </span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-primary font-semibold text-sm select-none">
                          {getUserInitial()}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="text-foreground hover:bg-muted"
                    aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                  >
                    {isMobileMenuOpen ? (
                      <X className="h-5 w-5" />
                    ) : (
                      <Menu className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </>
            ) : (
              /* Desktop Navigation - Not Authenticated */
              <>
                <div className="hidden md:flex items-center space-x-6">
                  <Link 
                    href="/features" 
                    className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                  >
                    Features
                  </Link>
                  <Link 
                    href="/pricing" 
                    className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                  >
                    Pricing
                  </Link>
                  <Link 
                    href="/about" 
                    className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                  >
                    About
                  </Link>
                </div>

                <div className="hidden md:flex items-center space-x-4">
                  <Link 
                    href="/login" 
                    className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link href="/register">
                    <Button className="bg-primary hover:bg-primary/90 transition-all duration-200 shadow-lg hover:shadow-xl">
                      Get Started Free
                    </Button>
                  </Link>
                </div>

                {/* Mobile Menu Button - Not Authenticated */}
                <div className="flex md:hidden items-center space-x-3">
                  <Link href="/login">
                    <Button variant="ghost" size="sm" className="text-foreground">
                      Sign In
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="text-foreground hover:bg-muted"
                    aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                  >
                    {isMobileMenuOpen ? (
                      <X className="h-5 w-5" />
                    ) : (
                      <Menu className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        <div className={`md:hidden fixed inset-x-0 top-16 bg-background/95 backdrop-blur-sm supports-[backdrop-filter]:bg-background/80 border-t transition-all duration-300 ease-in-out ${
          isMobileMenuOpen 
            ? 'opacity-100 visible translate-y-0' 
            : 'opacity-0 invisible -translate-y-2 pointer-events-none'
        }`}>
          <div className="container mx-auto px-4 py-6">
            {isAuthenticated ? (
              /* Mobile Menu - Authenticated */
              <div className="space-y-6">
                <div className="flex items-center space-x-3 pb-4 border-b">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center overflow-hidden">
                    {hasAvatarUrl() ? (
                      <div className="relative w-full h-full">
                        <Image
                          src={user?.avatar_url!}
                          alt={user?.name || 'User avatar'}
                          fill
                          className="object-cover"
                          sizes="40px"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement
                            target.style.display = 'none'
                            const fallbackSpan = target.parentElement?.querySelector('.avatar-fallback')
                            if (fallbackSpan) {
                              (fallbackSpan as HTMLElement).style.display = 'flex'
                            }
                          }}
                        />
                        <div className="avatar-fallback hidden w-full h-full items-center justify-center bg-gradient-to-br from-primary/20 to-primary/10">
                          <span className="text-primary font-semibold text-sm select-none">
                            {getUserInitial()}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <span className="text-primary font-semibold text-base select-none">
                        {getUserInitial()}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{user?.name || 'User'}</p>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <Link
                    href="/dashboard"
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground"
                  >
                    <Home className="h-5 w-5" />
                    <span className="font-medium">Dashboard</span>
                  </Link>
                  <Link
                    href="/explore"
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground"
                  >
                    <Compass className="h-5 w-5" />
                    <span className="font-medium">Explore</span>
                  </Link>
                  <Link
                    href="/projects"
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground"
                  >
                    <Folder className="h-5 w-5" />
                    <span className="font-medium">My Projects</span> 
                  </Link>
                  <Link
                    href="/profile"
                    className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground"
                  >
                    {/* <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center">
                      <span className="text-primary font-semibold text-xs">
                        {getUserInitial()}
                      </span>
                    </div> */}
                  </Link>
                </div>

                <div className="pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center space-x-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </Button>
                </div>
              </div>
            ) : (
              /* Mobile Menu - Not Authenticated */
              <div className="space-y-6">
                <div className="space-y-1">
                  <Link
                    href="/features"
                    className="block px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground font-medium"
                  >
                    Features
                  </Link>
                  <Link
                    href="/pricing"
                    className="block px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground font-medium"
                  >
                    Pricing
                  </Link>
                  <Link
                    href="/about"
                    className="block px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground font-medium"
                  >
                    About
                  </Link>
                  <Link
                    href="/login"
                    className="block px-4 py-3 rounded-lg hover:bg-muted transition-colors text-foreground font-medium"
                  >
                    Sign In
                  </Link>
                </div>

                <div className="pt-4">
                  <Link href="/register" className="block">
                    <Button className="w-full bg-primary hover:bg-primary/90 transition-all duration-200 shadow-lg hover:shadow-xl">
                      Get Started Free
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Backdrop for mobile menu */}
      {isMobileMenuOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  )
}