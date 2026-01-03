import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import React from 'react'
import { Button } from '../ui/button'

const Header = () => {
   const { user, isAuthenticated } = useAuth()
  return (
    <>
        <nav className="container mx-auto px-4 sm:px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href="/explore" className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back to Explore</span>
          </Link>
          
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-foreground/80 hidden sm:inline">Hi, {user?.name}!</span>
                <Link href="/dashboard">
                  <Button className="bg-primary hover:bg-primary/90 transition-all duration-200 shadow-lg hover:shadow-xl text-sm">
                    Dashboard
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
                  Sign In
                </Link>
                <Link href="/register">
                  <Button className="bg-primary hover:bg-primary/90 transition-all duration-200 shadow-lg hover:shadow-xl text-sm">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>
    </>
  )
}

export default Header