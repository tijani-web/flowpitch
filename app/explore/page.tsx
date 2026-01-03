'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import { calculateProjectProgress } from '@/lib/progress'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Search, 
  Filter, 
  TrendingUp, 
  Users, 
  Clock, 
  Loader2, 
  Eye, 
  Rocket,
  Star,
  Zap,
  Calendar
} from 'lucide-react'
import PageWrapper from '@/components/PageWrapper'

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

const categories = [
  'All', 
  'AI & Machine Learning', 
  'SaaS & Productivity', 
  'Fintech & Payments', 
  'Healthcare & BioTech', 
  'E-commerce & Retail', 
  'Developer Tools', 
  'Education & EdTech',
  'Gaming & Entertainment',
  'Social & Community'
]

// Hero Section Component - RESPONSIVE
function HeroSection({ searchQuery, setSearchQuery }: { searchQuery: string; setSearchQuery: (query: string) => void }) {
  return (
    <section className="w-full px-4 sm:px-6 py-8 sm:py-12 md:py-16 text-center">
      <div className="max-w-4xl mx-auto">
        <Badge variant="secondary" className="mb-3 sm:mb-4 px-3 sm:px-4 py-0.5 sm:py-1 text-xs sm:text-sm">
          🚀 Discover the Future of Products
        </Badge>
        
        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-bold tracking-tight mb-4 sm:mb-6">
          Explore <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">Public Roadmaps</span>
        </h1>
        
        <p className="text-sm sm:text-base md:text-xl text-muted-foreground mb-6 sm:mb-8 leading-relaxed">
          See what innovative teams are building next. Track progress, vote on features, and get inspired by the future of product development.
        </p>

        {/* Search Bar */}
        <div className="max-w-lg sm:max-w-2xl mx-auto mb-6 sm:mb-8 px-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4 sm:w-5 sm:h-5" />
            <Input
              type="text"
              placeholder="Search projects, features, or categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 sm:pl-12 pr-4 py-2.5 sm:py-3 text-sm sm:text-base md:text-lg border-2 focus:border-primary/50 transition-all duration-200 bg-background"
            />
          </div>
        </div>

        {/* Quick Stats */}
        <div className="flex flex-wrap justify-center gap-3 sm:gap-4 md:gap-6 text-xs sm:text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Rocket className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
            <span>100+ Active Roadmaps</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Zap className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500" />
            <span>5000+ Features Tracked</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Users className="w-3 h-3 sm:w-4 sm:h-4 text-blue-500" />
            <span>10K+ Community Votes</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function ExplorePage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState('trending')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const { isAuthenticated, token } = useAuth()

  const fetchProjects = useCallback(async (pageNum: number = 1, append: boolean = false) => {
    try {
      if (pageNum === 1) {
        setLoading(true)
      } else {
        setLoadingMore(true)
      }
      
      setError('')
      
      const response = await api.search.searchPublicProjects({
        q: searchQuery,
        category: selectedCategory !== 'All' ? selectedCategory : undefined,
        sortBy: sortBy === 'trending' ? 'votes' : 
                sortBy === 'newest' ? 'createdAt' : 
                sortBy === 'progress' ? 'progress' : 'followers',
        sortOrder: 'desc',
        page: pageNum,
        limit: 12
      })
      
      let newProjects = response.data?.projects || response.data || response.projects || []
      
      // Calculate real progress for each project
      newProjects = newProjects.map((project: Project) => ({
        ...project,
        progress: calculateProjectProgress(project.features)
      }))

      if (append) {
        setProjects(prev => [...prev, ...newProjects])
      } else {
        setProjects(newProjects)
      }

      setHasMore(newProjects.length === 12)

    } catch (err: any) {
      console.error('Failed to fetch projects:', err)
      setError(err.message || 'Failed to load projects. Please try again.')
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }, [searchQuery, selectedCategory, sortBy])

  // Initial load and when filters change
  useEffect(() => {
    setPage(1)
    fetchProjects(1, false)
  }, [fetchProjects])

  // Load more function
  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return
    
    const nextPage = page + 1
    setPage(nextPage)
    await fetchProjects(nextPage, true)
  }, [page, loadingMore, hasMore, fetchProjects])

  // Calculate project stats with real progress
  const getProjectStats = (project: Project) => {
    const totalVotes = project._count?.votes || 0
    const featureCount = project._count?.features || project.features?.length || 0
    const followerCount = project._count?.followers || 0
    const progress = project.progress || calculateProjectProgress(project.features)

    return { totalVotes, featureCount, followerCount, progress }
  }

  // Get progress color based on percentage
  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'text-green-500'
    if (progress >= 50) return 'text-yellow-500'
    if (progress >= 25) return 'text-orange-500'
    return 'text-red-500'
  }

  // Get progress variant for badge
  const getProgressVariant = (progress: number) => {
    if (progress >= 80) return 'default'
    if (progress >= 50) return 'secondary'
    if (progress >= 25) return 'outline'
    return 'destructive'
  }

  // Skeleton loader component - RESPONSIVE
  const ProjectSkeleton = () => (
    <Card className="animate-pulse border-2">
      <CardHeader className="pb-3 sm:pb-4">
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div className="flex items-center space-x-2 sm:space-x-3">
            <div className="w-9 h-9 sm:w-12 sm:h-12 bg-muted rounded-lg sm:rounded-xl" />
            <div className="space-y-1.5 sm:space-y-2">
              <div className="h-3 sm:h-4 bg-muted rounded w-24 sm:w-32" />
              <div className="h-2.5 sm:h-3 bg-muted rounded w-16 sm:w-24" />
            </div>
          </div>
        </div>
        <div className="space-y-1.5 sm:space-y-2">
          <div className="h-2.5 sm:h-3 bg-muted rounded w-full" />
          <div className="h-2.5 sm:h-3 bg-muted rounded w-5/6" />
        </div>
      </CardHeader>
      <CardContent className="space-y-3 sm:space-y-4">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="flex justify-between">
            <div className="h-2.5 sm:h-3 bg-muted rounded w-16 sm:w-20" />
            <div className="h-2.5 sm:h-3 bg-muted rounded w-6 sm:w-8" />
          </div>
          <div className="w-full bg-muted rounded-full h-1.5 sm:h-2" />
        </div>
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="text-center">
              <div className="h-2.5 sm:h-3 bg-muted rounded w-full mb-1" />
              <div className="h-3 sm:h-4 bg-muted rounded w-8 sm:w-12 mx-auto" />
            </div>
          ))}
        </div>
        <div className="h-8 sm:h-10 bg-muted rounded-lg" />
      </CardContent>
    </Card>
  )

  if (loading && projects.length === 0) {
    return (
      <PageWrapper>
        <div className="min-h-screen bg-background">
        <HeroSection searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        
        <section className="w-full px-4 sm:px-6 pb-12 sm:pb-16 md:pb-20">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
              {[...Array(6)].map((_, i) => (
                <ProjectSkeleton key={i} />
              ))}
            </div>
          </div>
        </section>
      </div>
      </PageWrapper>
    )
  }

  return (
   <PageWrapper>
     <div className="min-h-screen bg-background">
      <HeroSection searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

      {/* Error State */}
      {error && (
        <div className="w-full px-4 sm:px-6 mb-4 sm:mb-6">
          <div className="max-w-7xl mx-auto">
            <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 sm:p-4 text-center">
              <p className="text-destructive text-sm sm:text-base">{error}</p>
              <Button 
                variant="outline" 
                className="mt-2 sm:mt-3 text-xs sm:text-sm px-3 sm:px-4 py-1.5 sm:py-2"
                onClick={() => fetchProjects(1, false)}
              >
                Retry
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Filters & Sort - RESPONSIVE */}
      <section className="w-full px-4 sm:px-6 mb-8 sm:mb-10 md:mb-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-start lg:items-center justify-between">
            {/* Category Filters - Scrollable on mobile */}
            <div className="w-full lg:w-auto overflow-hidden">
              <div className="flex overflow-x-auto pb-2 -mx-1 px-1 sm:mx-0 sm:px-0 sm:overflow-visible sm:flex-wrap gap-1.5 sm:gap-2 scrollbar-hide">
                {categories.map(category => (
                  <Button
                    key={category}
                    variant={selectedCategory === category ? "default" : "outline"}
                    onClick={() => setSelectedCategory(category)}
                    className="rounded-full whitespace-nowrap text-xs sm:text-sm px-3 sm:px-4 py-1 sm:py-1.5 h-auto"
                    size="sm"
                  >
                    {category === 'All' ? 'All' : 
                     window.innerWidth < 640 ? category.split(' ')[0] : 
                     window.innerWidth < 768 ? category.split(' & ')[0] : category}
                  </Button>
                ))}
              </div>
            </div>

            {/* Sort Options */}
            <div className="flex items-center gap-2 sm:gap-3 md:gap-4 mt-2 sm:mt-0">
              <Filter className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-foreground" />
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-background border rounded-lg px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 w-full sm:w-auto"
              >
                <option value="trending">🔥 Trending</option>
                <option value="newest">🆕 Newest</option>
                <option value="progress">📈 Most Progress</option>
                <option value="followers">👥 Most Followed</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Projects Grid - RESPONSIVE */}
      <section className="w-full px-4 sm:px-6 pb-12 sm:pb-16 md:pb-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
            {projects.map((project) => {
              const stats = getProjectStats(project)
              const daysAgo = Math.floor((new Date().getTime() - new Date(project.createdAt).getTime()) / (1000 * 3600 * 24))
              
              return (
                <Card key={project.id} className="group hover:shadow-xl transition-all duration-300 border-2 hover:border-primary/30 cursor-pointer h-full flex flex-col">
                  <CardHeader className="pb-3 sm:pb-4 flex-1">
                    <div className="flex items-start justify-between mb-3 sm:mb-4">
                      <div className="flex items-center space-x-2 sm:space-x-3">
                        <div className="w-9 h-9 sm:w-12 sm:h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg sm:rounded-xl flex items-center justify-center overflow-hidden group-hover:scale-110 transition-transform duration-200 border">
                          {project.logo_url ? (
                            <div className="relative w-5 h-5 sm:w-8 sm:h-8">
                              <Image
                                src={project.logo_url}
                                alt={project.title}
                                fill
                                className="object-cover rounded"
                              />
                            </div>
                          ) : (
                            <Rocket className="w-4 h-4 sm:w-6 sm:h-6 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-sm sm:text-base md:text-lg group-hover:text-primary transition-colors duration-200 line-clamp-1">
                            {project.title}
                          </CardTitle>
                          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1 line-clamp-1">
                            by {project.owner.name}
                          </p>
                        </div>
                      </div>
                      <Badge variant={getProgressVariant(stats.progress)} className="flex items-center gap-0.5 sm:gap-1 text-xs sm:text-sm px-1.5 sm:px-2 py-0.5 sm:py-1">
                        <span className={getProgressColor(stats.progress)}>●</span>
                        {stats.progress}%
                      </Badge>
                    </div>
                    
                    <CardDescription className="text-xs sm:text-sm leading-relaxed line-clamp-3">
                      {project.description || 'No description available yet. Check out their roadmap to learn more!'}
                    </CardDescription>
                    
                    {project.category && (
                      <Badge variant="outline" className="mt-2 sm:mt-3 w-fit text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1">
                        {project.category}
                      </Badge>
                    )}
                  </CardHeader>
                  
                  <CardContent className="space-y-3 sm:space-y-4 pt-0">
                    {/* Progress Bar */}
                    <div className="space-y-1.5 sm:space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Roadmap Progress</span>
                        <span className={`font-medium ${getProgressColor(stats.progress)}`}>
                          {stats.progress}% Complete
                        </span>
                      </div>
                      <Progress value={stats.progress} className="h-1.5 sm:h-2" />
                    </div>
                    
                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-4 text-center">
                      <div>
                        <div className="flex items-center justify-center space-x-1 text-xs text-muted-foreground mb-1">
                          <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          <span>Votes</span>
                        </div>
                        <div className="font-bold text-foreground text-xs sm:text-sm">{stats.totalVotes.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="flex items-center justify-center space-x-1 text-xs text-muted-foreground mb-1">
                          <Users className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          <span>Followers</span>
                        </div>
                        <div className="font-bold text-foreground text-xs sm:text-sm">{stats.followerCount.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="flex items-center justify-center space-x-1 text-xs text-muted-foreground mb-1">
                          <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                          <span>Features</span>
                        </div>
                        <div className="font-bold text-foreground text-xs sm:text-sm">{stats.featureCount}</div>
                      </div>
                    </div>

                    {/* Project Age */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span>{daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                        <span>Public Roadmap</span>
                      </div>
                    </div>

                    {/* CTA Button */}
                    <Link href={`/projects/${project.id}`}>
                      <Button className="w-full bg-primary hover:bg-primary/90 transition-all duration-200 group-hover:scale-105 text-xs sm:text-sm px-4 py-1.5 sm:py-2">
                        View Roadmap
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              )
            })}

            {/* Loading more skeletons */}
            {loadingMore && (
              <>
                {[...Array(3)].map((_, i) => (
                  <ProjectSkeleton key={`skeleton-${i}`} />
                ))}
              </>
            )}
          </div>

          {/* Load more button */}
          {hasMore && !loadingMore && (
            <div className="text-center mt-8 sm:mt-10 md:mt-12">
              <Button onClick={loadMore} variant="outline" className="px-6 sm:px-8 py-2 sm:py-2.5 text-sm sm:text-base" size="lg">
                {loadingMore ? (
                  <>
                    <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 mr-2 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Load More Projects'
                )}
              </Button>
            </div>
          )}

          {/* Empty State - RESPONSIVE */}
          {projects.length === 0 && !loading && (
            <div className="text-center py-12 sm:py-16 md:py-20">
              <div className="text-4xl sm:text-5xl md:text-6xl mb-3 sm:mb-4">🔍</div>
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3">
                {searchQuery || selectedCategory !== 'All' ? 'No projects found' : 'No public roadmaps yet'}
              </h3>
              <p className="text-muted-foreground mb-4 sm:mb-6 max-w-md mx-auto text-sm sm:text-base">
                {searchQuery || selectedCategory !== 'All' 
                  ? 'Try adjusting your search or filters to find what you\'re looking for.'
                  : 'Be the first to create a public roadmap and share your vision with the community!'
                }
              </p>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 md:gap-4 justify-center">
                <Button 
                  onClick={() => {
                    setSearchQuery('')
                    setSelectedCategory('All')
                  }}
                  variant="outline"
                  className="text-xs sm:text-sm px-4 py-1.5 sm:py-2"
                >
                  Clear filters
                </Button>
                {isAuthenticated && (
                  <Link href="/projects/create">
                    <Button className="text-xs sm:text-sm px-4 py-1.5 sm:py-2">
                      Create Your Roadmap
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* Sign Up CTA - RESPONSIVE */}
          {!isAuthenticated && projects.length > 0 && (
            <div className="text-center mt-8 sm:mt-12 md:mt-16 p-4 sm:p-6 md:p-8 bg-gradient-to-r from-primary/5 to-primary/10 rounded-xl sm:rounded-2xl border">
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-3 sm:mb-4">Ready to engage with these roadmaps?</h3>
              <p className="text-muted-foreground mb-4 sm:mb-6 max-w-md mx-auto text-sm sm:text-base">
                Sign up to vote on features, leave feedback, and follow your favorite projects.
              </p>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 md:gap-4 justify-center">
                <Link href="/register">
                  <Button size="lg" className="text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-2.5 bg-primary hover:bg-primary/90">
                    Join FlowPitch Free
                  </Button>
                </Link>
                <Link href="/login">
                  <Button variant="outline" size="lg" className="text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-2.5">
                    Sign In
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
   </PageWrapper>
  )
}