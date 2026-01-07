// app/page.tsx - FULL CODE RESPONSIVE
'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { api } from '@/lib/api'
import { Loader2, TrendingUp, Users, Zap, ArrowRight, Rocket, Sparkles, CheckCircle, Star, ArrowDown } from 'lucide-react'

// Use the same Project interface from explore
interface Project {
  id: string
  title: string
  description: string
  category: string
  logo_url: string
  visibility: 'public' | 'private'
  slug: string
  createdAt: string
  progress: number
  features?: any[]
  owner: {
    id: string
    name: string
    username: string
    avatar_url: string
  }
  _count?: {
    features: number
    followers: number
    votes: number
  }
}

const stats = [
  { number: "800+", label: "Projects Created" },
  { number: "120+", label: "Features Suggested" },
  { number: "1K+", label: "Community Votes" },
  { number: "500+", label: "Teams Building" }
]

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Product Manager",
    company: "Stripe",
    avatar: "SC",
    quote: "FlowPitch transformed how we gather and prioritize feature requests. Our users love being part of the process!"
  },
  {
    name: "Marcus Rodriguez",
    role: "Founder",
    company: "Acme Inc",
    avatar: "MR", 
    quote: "Finally, a tool that makes roadmap planning collaborative and transparent. Our engagement skyrocketed."
  },
  {
    name: "Jessica Kim",
    role: "Head of Product",
    company: "Figma",
    avatar: "JK",
    quote: "The voting system alone saved us countless hours of prioritization meetings. Game changer."
  }
]

// Helper to calculate progress
const calculateProgress = (project: any): number => {
  // Simple progress calculation based on features status
  if (!project.features || project.features.length === 0) return 25
  
  const completed = project.features.filter((f: any) => f.status === 'completed').length
  const total = project.features.length
  
  return Math.round((completed / total) * 100) || 25
}

// Helper to get project stats
const getProjectStats = (project: Project) => {
  const totalVotes = project._count?.votes || 0
  const featureCount = project._count?.features || project.features?.length || 0
  const followerCount = project._count?.followers || 0
  const progress = project.progress || calculateProgress(project) || 25

  return { totalVotes, featureCount, followerCount, progress }
}

// Get progress color
const getProgressColor = (progress: number) => {
  if (progress >= 80) return 'text-green-500'
  if (progress >= 50) return 'text-yellow-500'
  if (progress >= 25) return 'text-orange-500'
  return 'text-red-500'
}

// Get progress variant
const getProgressVariant = (progress: number) => {
  if (progress >= 80) return 'default'
  if (progress >= 50) return 'secondary'
  if (progress >= 25) return 'outline'
  return 'destructive'
}

export default function Home() {
  const { user, isAuthenticated } = useAuth()
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchFeaturedProjects()
  }, [])

  const fetchFeaturedProjects = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      const response = await api.search.searchPublicProjects({
        sortBy: 'createdAt',
        sortOrder: 'asc',
        limit: 15
      })
      
      const projectsData = response.data?.projects || response.data || response.projects || []
      
      if (projectsData.length === 0) {
        setFeaturedProjects(getFallbackProjects())
        return
      }
      
      const projects = projectsData.slice(0, 3).map((project: any) => {
        const owner = project.owner || {
          id: 'unknown',
          name: 'Anonymous',
          username: 'anonymous',
          avatar_url: ''
        }
        
        const _count = {
          features: project._count?.features || project.featuresCount || 0,
          followers: project._count?.followers || project.followersCount || 0,
          votes: project._count?.votes || project.votes || 0
        }
        
        return {
          id: project.id || `project-${Math.random()}`,
          title: project.title || project.name || 'Unnamed Project',
          description: project.description || 'No description available',
          category: project.category || 'Uncategorized',
          logo_url: project.logo_url || project.logo || '',
          visibility: project.visibility || 'public',
          slug: project.slug || project.id || 'unknown',
          createdAt: project.createdAt || new Date().toISOString(),
          progress: calculateProgress(project),
          features: project.features || [],
          owner: owner,
          _count: _count
        }
      })
      
      setFeaturedProjects(projects)
      
    } catch (err: any) {
      console.error('Failed to fetch featured projects:', err)
      setError('Failed to load featured projects')
      setFeaturedProjects(getFallbackProjects())
    } finally {
      setIsLoading(false)
    }
  }

  // Fallback projects if API fails
  const getFallbackProjects = (): Project[] => [
    {
      id: '1',
      title: "Notion AI",
      description: "Building the future of workspace intelligence",
      category: "SaaS & Productivity",
      logo_url: "",
      visibility: 'public',
      slug: 'notion-ai',
      createdAt: new Date().toISOString(),
      progress: 78,
      features: [],
      owner: {
        id: '1',
        name: "Notion Team",
        username: "notion",
        avatar_url: ""
      },
      _count: {
        features: 47,
        followers: 342,
        votes: 1242
      }
    },
    {
      id: '2',
      title: "Linear",
      description: "The issue tracking tool you'll enjoy using",
      category: "Developer Tools",
      logo_url: "",
      visibility: 'public',
      slug: 'linear',
      createdAt: new Date().toISOString(),
      progress: 65,
      features: [],
      owner: {
        id: '2',
        name: "Linear Team",
        username: "linear",
        avatar_url: ""
      },
      _count: {
        features: 32,
        followers: 287,
        votes: 892
      }
    },
    {
      id: '3',
      title: "Arc Browser",
      description: "Reinventing the browser experience",
      category: "Developer Tools",
      logo_url: "",
      visibility: 'public',
      slug: 'arc-browser',
      createdAt: new Date().toISOString(),
      progress: 42,
      features: [],
      owner: {
        id: '3',
        name: "The Browser Company",
        username: "arc",
        avatar_url: ""
      },
      _count: {
        features: 28,
        followers: 521,
        votes: 1567
      }
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 overflow-x-hidden">
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto">
          <div className="text-center px-4">
            {isAuthenticated ? (
              <>
                <Badge variant="secondary" className="mb-4 sm:mb-6 px-3 sm:px-4 py-1 text-xs sm:text-sm font-medium">
                  👋 Welcome back, {user?.name}!
                </Badge>
                
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 sm:mb-6">
                  Continue Building
                  <span className="block bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mt-1 sm:mt-2">
                    Your Vision
                  </span>
                </h1>
                
                <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8 leading-relaxed px-2">
                  Pick up where you left off. Check your projects, review new feedback, and keep building what matters.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center mb-12 sm:mb-16 max-w-lg mx-auto px-4">
                  <Link href="/dashboard" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full sm:w-auto h-11 sm:h-12 px-6 sm:px-8 text-sm sm:text-base font-semibold bg-primary hover:bg-primary/90 transition-all duration-200 shadow-xl hover:shadow-2xl">
                      Go to Dashboard
                    </Button>
                  </Link>
                  <Link href="/explore" className="w-full sm:w-auto">
                    <Button variant="outline" size="lg" className="w-full sm:w-auto h-11 sm:h-12 px-6 sm:px-8 text-sm sm:text-base font-semibold border-2">
                      Explore Projects
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <Badge variant="secondary" className="mb-4 sm:mb-6 px-3 sm:px-4 py-1 text-xs sm:text-sm font-medium">
                  🚀 Trusted by 500+ product teams worldwide
                </Badge>
                
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-4 sm:mb-6">
                  Build Your Product
                  <span className="block bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mt-1 sm:mt-2">
                    Together
                  </span>
                </h1>
                
                <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-6 sm:mb-8 leading-relaxed px-2">
                  Create beautiful roadmaps, collect feature ideas, and let your community vote. 
                  Turn user feedback into actionable product plans.
                </p>

                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center mb-12 sm:mb-16 max-w-lg mx-auto px-4">
                  <Link href="/register" className="w-full sm:w-auto">
                    <Button size="lg" className="w-full sm:w-auto h-11 sm:h-12 px-6 sm:px-8 text-sm sm:text-base font-semibold bg-primary hover:bg-primary/90 transition-all duration-200 shadow-xl hover:shadow-2xl">
                      Start Building Free
                    </Button>
                  </Link>
                  <Link href="/explore" className="w-full sm:w-auto">
                    <Button variant="outline" size="lg" className="w-full sm:w-auto h-11 sm:h-12 px-6 sm:px-8 text-sm sm:text-base font-semibold border-2">
                      Explore Roadmaps
                    </Button>
                  </Link>
                </div>
              </>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 max-w-4xl mx-auto px-4 mb-12 sm:mb-20">
              {stats.map((stat, index) => (
                <div key={index} className="text-center p-3 sm:p-4 bg-white/50 dark:bg-black/20 rounded-xl">
                  <div className="text-xl sm:text-2xl md:text-3xl font-bold text-foreground mb-1 sm:mb-2">{stat.number}</div>
                  <div className="text-xs sm:text-sm text-muted-foreground font-medium leading-tight">{stat.label}</div>
                </div>
              ))}
            </div>

            {/* Demo Preview */}
            {/* <div className="relative max-w-6xl mx-auto px-4">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-primary/10 blur-3xl rounded-full -z-10"></div>
              <div className="relative bg-card border rounded-2xl sm:rounded-3xl p-1 shadow-xl">
                <div className="bg-muted/50 rounded-xl p-6 sm:p-8 min-h-[300px] sm:min-h-[400px] flex items-center justify-center">
                  <div className="text-center space-y-3 sm:space-y-4">
                    <div className="text-4xl sm:text-6xl">🎯</div>
                    <h3 className="text-lg sm:text-2xl font-semibold">Interactive Roadmap Preview</h3>
                    <p className="text-sm sm:text-base text-muted-foreground">See your product vision come to life</p>
                  </div>
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </section>

      {/* Featured Projects Section */}
      <section id="featured" className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 sm:mb-12 lg:mb-16 px-4">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">
              Featured <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">Public Roadmaps</span>
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Discover how leading teams use FlowPitch to build in public
            </p>
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center min-h-[300px]">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">{error}</p>
              <Button variant="outline" onClick={fetchFeaturedProjects}>
                Retry
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 px-4 sm:px-0 max-w-6xl mx-auto">
              {featuredProjects.map((project) => {
                const stats = getProjectStats(project)
                const daysAgo = Math.floor((new Date().getTime() - new Date(project.createdAt).getTime()) / (1000 * 3600 * 24))
                
                return (
                  <Card 
                    key={project.id} 
                    className="group hover:shadow-xl sm:hover:shadow-2xl transition-all duration-300 border-2 hover:border-primary/20 cursor-pointer h-full flex flex-col"
                  >
                    <CardHeader className="pb-4 flex-1">
                      <div className="flex items-start justify-between mb-4 gap-3">
                        <div className="flex items-start space-x-3 min-w-0">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 flex-shrink-0 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center text-lg sm:text-2xl border">
                            {project.logo_url ? (
                              <div className="relative w-6 h-6 sm:w-8 sm:h-8">
                                <img
                                  src={project.logo_url}
                                  alt={project.title}
                                  className="object-cover rounded"
                                />
                              </div>
                            ) : (
                              <Rocket className="w-4 h-4 sm:w-6 sm:h-6 text-primary" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <CardTitle className="text-lg sm:text-xl truncate group-hover:text-primary transition-colors">
                              {project.title}
                            </CardTitle>
                            <Badge variant="secondary" className="mt-1 text-xs">
                              {project.category}
                            </Badge>
                          </div>
                        </div>
                        <Badge variant={getProgressVariant(stats.progress)} className="flex items-center gap-1 text-xs sm:text-sm flex-shrink-0">
                          <span className={getProgressColor(stats.progress)}>●</span>
                          {stats.progress}%
                        </Badge>
                      </div>
                      <CardDescription className="text-sm sm:text-base leading-relaxed line-clamp-3">
                        {project.description}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="space-y-4 pt-0">
                      {/* Progress Bar */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground text-xs sm:text-sm">Progress</span>
                          <span className={`font-medium text-xs sm:text-sm ${getProgressColor(stats.progress)}`}>
                            {stats.progress}%
                          </span>
                        </div>
                        <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                          <div 
                            className="bg-gradient-to-r from-primary to-primary/70 h-full rounded-full transition-all duration-500"
                            style={{ width: `${stats.progress}%` }}
                          />
                        </div>
                      </div>
                      
                      {/* Stats */}
                      <div className="flex justify-between text-sm">
                        <div className="text-center">
                          <div className="font-bold text-foreground flex items-center justify-center gap-1 text-xs sm:text-sm">
                            <TrendingUp className="h-3 w-3" />
                            {stats.totalVotes.toLocaleString()}
                          </div>
                          <div className="text-muted-foreground text-xs">Votes</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-foreground flex items-center justify-center gap-1 text-xs sm:text-sm">
                            <Zap className="h-3 w-3" />
                            {stats.featureCount}
                          </div>
                          <div className="text-muted-foreground text-xs">Features</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold text-foreground flex items-center justify-center gap-1 text-xs sm:text-sm">
                            <Users className="h-3 w-3" />
                            {stats.followerCount}
                          </div>
                          <div className="text-muted-foreground text-xs">Followers</div>
                        </div>
                      </div>
                      
                      <div className="pt-2 border-t">
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <div className="truncate max-w-[50%]">by {project.owner.name}</div>
                          <div className="flex-shrink-0">{daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}</div>
                        </div>
                      </div>

                      <Link href={`/projects/${project.id}`} className="block">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full mt-3 group-hover:border-primary group-hover:text-primary transition-colors text-sm"
                        >
                          View Roadmap
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}

          {/* View All Projects Link */}
          <div className="text-center mt-8 sm:mt-12 px-4">
            <Link href="/explore">
              <Button variant="ghost" className="gap-2 text-sm sm:text-base">
                View All Public Projects
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

       {/* How It Works */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20">
  <div className="max-w-7xl mx-auto">
    <div className="text-center mb-8 sm:mb-12 lg:mb-16 px-4">
      <Badge variant="outline" className="mb-4 px-4 py-1 text-sm font-medium border-primary/30">
        ✨ Simple & Powerful
      </Badge>
      <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6">
        How <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">It Works</span>
      </h2>
      <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
        Three simple steps to transform your product development with community-driven feedback
      </p>
    </div>

    <div className="relative max-w-6xl mx-auto">
      {/* Connecting line for desktop */}
      <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 -translate-y-1/2 z-0" />
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
        {[
          { 
            step: "01", 
            title: "Create Your Roadmap", 
            description: "Set up your project, define roadmap stages, and customize your public page.", 
            icon: "🎯",
            bgColor: "from-blue-500/10 to-blue-600/5",
            iconBg: "bg-blue-500/20",
            iconColor: "text-blue-500"
          },
          { 
            step: "02", 
            title: "Collect Feature Ideas", 
            description: "Let your community suggest features and vote on what to build next.", 
            icon: "💡",
            bgColor: "from-purple-500/10 to-purple-600/5",
            iconBg: "bg-purple-500/20",
            iconColor: "text-purple-500"
          },
          { 
            step: "03", 
            title: "Build Together", 
            description: "Prioritize based on real demand and keep everyone updated on progress.", 
            icon: "🚀",
            bgColor: "from-green-500/10 to-green-600/5",
            iconBg: "bg-green-500/20",
            iconColor: "text-green-500"
          }
        ].map((item, index) => (
          <div 
            key={item.step} 
            className="relative group"
          >
            {/* Step number for desktop */}
            <div className="hidden lg:flex absolute -top-6 left-1/2 -translate-x-1/2 z-10">
              <div className="w-12 h-12 rounded-full bg-background border-4 border-background flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">{item.step}</span>
                </div>
              </div>
            </div>

            {/* Step card */}
            <div className={`
              relative bg-card border rounded-2xl p-6 sm:p-8 
              transition-all duration-300 
              hover:shadow-xl hover:border-primary/30 
              h-full
              ${index === 1 ? 'lg:-translate-y-4' : ''}
            `}>
              {/* Mobile step number */}
              <div className="lg:hidden flex items-center justify-center mb-6">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">{item.step}</span>
                </div>
              </div>

              {/* Icon */}
              <div className={`
                w-16 h-16 rounded-2xl ${item.iconBg} 
                flex items-center justify-center 
                text-3xl mb-6 mx-auto
                transition-transform duration-300 
                group-hover:scale-110
              `}>
                <span className={item.iconColor}>{item.icon}</span>
              </div>

              {/* Content */}
              <div className="text-center space-y-4">
                <h3 className="text-xl sm:text-2xl font-bold text-foreground">
                  {item.title}
                </h3>
                <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Bottom arrow for mobile/tablet */}
              {index < 2 && (
                <div className="lg:hidden flex justify-center mt-8">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <ArrowDown className="h-4 w-4 text-primary" />
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Tablet view - 2 columns with proper alignment */}
      <div className="md:hidden lg:hidden mt-12">
        <div className="flex flex-col items-center space-y-8">
          {[0, 1, 2].map((index) => (
            <div key={index} className="flex items-center space-x-6 max-w-lg">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                  <span className="text-white font-bold text-lg">0{index + 1}</span>
                </div>
              </div>
              <div className="text-left">
                <h4 className="text-lg font-bold text-foreground">
                  {["Create", "Collect", "Build"][index]}
                </h4>
                <p className="text-muted-foreground text-sm">
                  {[
                    "Set up your roadmap",
                    "Gather community feedback",
                    "Prioritize and build together"
                  ][index]}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* CTA */}
    <div className="text-center mt-12 sm:mt-16 lg:mt-20">
      <Link href="/register">
        <Button size="lg" className="h-12 px-8 text-base font-semibold bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl gap-2">
          <Rocket className="h-5 w-5" />
          Start Building Now
        </Button>
      </Link>
      <p className="text-sm text-muted-foreground mt-4">
        Join 500+ teams building better products
      </p>
    </div>
  </div>
      </section>

      {/* Testimonials */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-8 sm:mb-12 lg:mb-16 px-4">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">
              Loved by <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">Product Teams</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-6xl mx-auto px-4 sm:px-0">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 h-full">
                <CardContent className="p-6 sm:p-8">
                  <div className="flex items-start sm:items-center space-x-3 sm:space-x-4 mb-4">
                    <Avatar className="w-10 h-10 sm:w-12 sm:h-12 border-2 border-primary/20 flex-shrink-0">
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm sm:text-base">
                        {testimonial.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm sm:text-base truncate">{testimonial.name}</div>
                      <div className="text-xs sm:text-sm text-muted-foreground truncate">
                        {testimonial.role} • {testimonial.company}
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground leading-relaxed italic text-sm sm:text-base">
                    "{testimonial.quote}"
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20">
        <div className="max-w-4xl mx-auto">
          <div className="text-center px-4">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6">
              Ready to Build Your 
              <span className="block bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mt-1 sm:mt-2">
                Community Roadmap?
              </span>
            </h2>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-6 sm:mb-8 max-w-2xl mx-auto">
              Join thousands of product teams building better products with their community.
            </p>
            <Link href="/register">
              <Button size="lg" className="h-12 sm:h-14 px-8 sm:px-12 text-sm sm:text-base md:text-lg font-semibold bg-primary hover:bg-primary/90 transition-all duration-200 shadow-xl hover:shadow-2xl">
                Start Free Today 🚀
              </Button>
            </Link>
            <p className="text-xs sm:text-sm text-muted-foreground mt-3 sm:mt-4">
              No credit card required • Free forever plan
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  )
}