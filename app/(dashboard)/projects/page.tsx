// app/projects/page.tsx - FIXED VERSION
'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { 
  Plus, 
  Grid, 
  List, 
  Search, 
  Filter, 
  MoreVertical,
  Globe,
  Lock,
  Users,
  Calendar,
  TrendingUp,
  Star,
  Loader2,
  Eye,
  Trash2,
  Edit,
  Home,
  ChevronRight,
  ChevronLeft
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface Project {
  id: string
  title: string
  description: string
  category: string
  logo_url: string
  visibility: 'public' | 'private'
  createdAt: string
  updatedAt: string
  progress: number  // This might be included in API response
  owner: {
    id: string
    name: string
    username: string
    avatar_url: string
  }
  _count: {
    features: number
    followers: number
    votes: number
  }
  features?: any[]
  stages?: any[]
}

// SAME CALCULATION FUNCTION AS DASHBOARD
const calculateProjectProgress = (project: any): number => {
  if (!project) return 0
  
  const stageFeatures = project.stages?.flatMap((stage: any) => stage.features || []) || []
  const rootFeatures = project.features || []
  const allFeatures = [...stageFeatures, ...rootFeatures]
  
  if (allFeatures.length === 0) return 0
  
  const completedFeatures = allFeatures.filter((f: any) => 
    f?.status?.toLowerCase() === 'completed'
  ).length
  
  const inProgressFeatures = allFeatures.filter((f: any) => 
    f?.status?.toLowerCase() === 'in_progress'
  ).length
  
  const underReviewFeatures = allFeatures.filter((f: any) => 
    f?.status?.toLowerCase() === 'under_review'
  ).length
  
  const weightedProgress = 
    (completedFeatures * 1) +
    (inProgressFeatures * 0.5) +
    (underReviewFeatures * 0.75)
  
  const totalWeight = allFeatures.length
  
  return Math.round((weightedProgress / totalWeight) * 100)
}

const categories = [
  'All Categories',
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

export default function ProjectsPage() {
  const { user, token } = useAuth()
  const [projects, setProjects] = useState<Project[]>([])
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  // Filters
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Categories')
  const [visibility, setVisibility] = useState<'all' | 'public' | 'private'>('all')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'name' | 'progress'>('newest')
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const itemsPerPage = 12

  // Fetch projects - USING DASHBOARD API TO GET SAME DATA
  const fetchProjects = useCallback(async () => {
    if (!token) return
    
    try {
      setLoading(true)
      setError('')
      
      // Try to get data from dashboard API (same as dashboard page)
      const dashboardResponse = await api.dashboard.getUserDashboard(token!)
      
      // Get projects from the same place dashboard does
      const dashboardProjects = dashboardResponse.data?.projects || {}
      
      // Combine owned and collaborating projects like dashboard does
      const allProjects = [
        ...(dashboardProjects.owned || []),
        ...(dashboardProjects.collaborating || [])
      ]
      
      // console.log('Projects data from dashboard API:', allProjects)
      
      if (allProjects.length === 0) {
        setProjects([])
        setFilteredProjects([])
        setLoading(false)
        return
      }
      
      // Calculate progress for each project
      const projectsWithProgress = allProjects.map((project: any) => {
        const progress = project.progress || calculateProjectProgress(project)
        // console.log(`Project "${project.title}": progress = ${progress}%`)
        return {
          ...project,
          progress: progress
        }
      })
      
      setProjects(projectsWithProgress)
      setFilteredProjects(projectsWithProgress)
      setTotalPages(Math.ceil(projectsWithProgress.length / itemsPerPage))
      
    } catch (err: any) {
      console.error('Failed to fetch projects:', err)
      
      // Fallback: Try projects API if dashboard fails
      try {
        console.log('Trying fallback to projects API...')
        const response = await api.projects.getMyProjects(token)
        const projectsData = response.data?.projects || response.data || response.projects || []
        
        const projectsWithProgress = projectsData.map((project: any) => ({
          ...project,
          progress: calculateProjectProgress(project)
        }))
        
        setProjects(projectsWithProgress)
        setFilteredProjects(projectsWithProgress)
        setTotalPages(Math.ceil(projectsWithProgress.length / itemsPerPage))
      } catch (fallbackErr) {
        setError(err.message || 'Failed to load projects')
      }
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    if (token) {
      fetchProjects()
    }
  }, [token, fetchProjects])

  // Apply filters
  useEffect(() => {
    if (!projects.length) return

    let filtered = [...projects]

    // Search filter
    if (search) {
      filtered = filtered.filter(project =>
        project.title.toLowerCase().includes(search.toLowerCase()) ||
        project.description?.toLowerCase().includes(search.toLowerCase()) ||
        project.category?.toLowerCase().includes(search.toLowerCase())
      )
    }

    // Category filter
    if (selectedCategory !== 'All Categories') {
      filtered = filtered.filter(project =>
        project.category === selectedCategory
      )
    }

    // Visibility filter
    if (visibility !== 'all') {
      filtered = filtered.filter(project =>
        project.visibility === visibility
      )
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case 'name':
          return a.title.localeCompare(b.title)
        case 'progress':
          return (b.progress || 0) - (a.progress || 0)
        default:
          return 0
      }
    })

    setFilteredProjects(filtered)
    setTotalPages(Math.ceil(filtered.length / itemsPerPage))
    setCurrentPage(1) // Reset to first page when filters change
  }, [projects, search, selectedCategory, visibility, sortBy])

  // Get current page projects
  const getCurrentPageProjects = () => {
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return filteredProjects.slice(startIndex, endIndex)
  }

  const handleDeleteProject = async (projectId: string) => {
    if (!token || !confirm('Are you sure you want to delete this project?')) return
    
    try {
      await api.projects.delete(token, projectId)
      // Remove from state
      setProjects(prev => prev.filter(p => p.id !== projectId))
    } catch (err) {
      console.error('Failed to delete project:', err)
      alert('Failed to delete project')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-6 py-8">
          <div className="text-center py-12">
            <div className="text-4xl mb-4">😵</div>
            <h2 className="text-2xl font-bold mb-2">Failed to load projects</h2>
            <p className="text-muted-foreground mb-6">{error}</p>
            <Button onClick={fetchProjects}>Try Again</Button>
          </div>
        </div>
      </div>
    )
  }

  const currentProjects = getCurrentPageProjects()
  const totalProjects = filteredProjects.length

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-6 py-8">
        {/* Breadcrumb */}
        <div className="mb-6">
          <nav className="flex items-center text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors flex items-center">
              <Home className="h-3 w-3 mr-1" />
              Home
            </Link>
            <ChevronRight className="h-3 w-3 mx-2" />
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <ChevronRight className="h-3 w-3 mx-2" />
            <span className="text-foreground font-medium">My Projects</span>
          </nav>
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold mb-2">My Projects</h1>
              <p className="text-muted-foreground">
                {totalProjects} {totalProjects === 1 ? 'project' : 'projects'} • Manage all your roadmaps
              </p>
            </div>
            
            <Link href="/projects/create">
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New Project
              </Button>
            </Link>
          </div>

          {/* Search and Filter Bar */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2">
                    <Filter className="h-4 w-4" />
                    Filters
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">Visibility</p>
                    <div className="flex gap-2 mt-1">
                      <Button
                        variant={visibility === 'all' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setVisibility('all')}
                        className="text-xs"
                      >
                        All
                      </Button>
                      <Button
                        variant={visibility === 'public' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setVisibility('public')}
                        className="text-xs"
                      >
                        <Globe className="h-3 w-3 mr-1" />
                        Public
                      </Button>
                      <Button
                        variant={visibility === 'private' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setVisibility('private')}
                        className="text-xs"
                      >
                        <Lock className="h-3 w-3 mr-1" />
                        Private
                      </Button>
                    </div>
                  </div>
                  
                  <DropdownMenuSeparator />
                  
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">Sort By</p>
                    <div className="space-y-1 mt-1">
                      {[
                        { value: 'newest', label: 'Newest First' },
                        { value: 'oldest', label: 'Oldest First' },
                        { value: 'name', label: 'Name (A-Z)' },
                        { value: 'progress', label: 'Progress' }
                      ].map((option) => (
                        <Button
                          key={option.value}
                          variant={sortBy === option.value ? 'secondary' : 'ghost'}
                          size="sm"
                          className="w-full justify-start text-xs h-8"
                          onClick={() => setSortBy(option.value as any)}
                        >
                          {sortBy === option.value && (
                            <ChevronRight className="h-3 w-3 mr-1" />
                          )}
                          {option.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </DropdownMenuContent>
              </DropdownMenu>

              <div className="flex border rounded-lg">
                <Button
                  variant={view === 'grid' ? 'default' : 'ghost'}
                  size="icon"
                  onClick={() => setView('grid')}
                  className="rounded-r-none"
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={view === 'list' ? 'default' : 'ghost'}
                  size="icon"
                  onClick={() => setView('list')}
                  className="rounded-l-none"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex overflow-x-auto pb-2 gap-2 scrollbar-hide">
            {categories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className="rounded-full whitespace-nowrap text-xs"
                size="sm"
              >
                {category}
              </Button>
            ))}
          </div>
        </div>

        {/* Results Stats */}
        <div className="mb-6 text-sm text-muted-foreground">
          Showing {currentProjects.length} of {totalProjects} projects
          {search && ` for "${search}"`}
          {selectedCategory !== 'All Categories' && ` in ${selectedCategory}`}
          {visibility !== 'all' && ` (${visibility} only)`}
        </div>

        {/* Projects Grid/List */}
        {currentProjects.length === 0 ? (
          <div className="text-center py-12 border rounded-lg">
            <div className="text-4xl mb-4">📭</div>
            <h3 className="text-xl font-semibold mb-2">No projects found</h3>
            <p className="text-muted-foreground mb-6">
              {search || selectedCategory !== 'All Categories' || visibility !== 'all' 
                ? 'Try adjusting your filters'
                : 'Create your first project to get started'}
            </p>
            <Link href="/projects/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create New Project
              </Button>
            </Link>
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentProjects.map((project) => {
              const daysAgo = Math.floor((new Date().getTime() - new Date(project.createdAt).getTime()) / (1000 * 3600 * 24))
              
              return (
                <Card key={project.id} className="group hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    {/* Project Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center">
                          {project.logo_url ? (
                            <img 
                              src={project.logo_url} 
                              alt={project.title}
                              className="w-6 h-6 rounded"
                            />
                          ) : (
                            <Eye className="h-5 w-5 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                            {project.title}
                          </h3>
                          <Badge variant="outline" className="mt-1 text-xs">
                            {project.visibility === 'public' ? (
                              <Globe className="h-2.5 w-2.5 mr-1" />
                            ) : (
                              <Lock className="h-2.5 w-2.5 mr-1" />
                            )}
                            {project.visibility}
                          </Badge>
                        </div>
                      </div>
                      
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/projects/${project.id}`}>
                              <Eye className="h-4 w-4 mr-2" />
                              View
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/projects/${project.id}/edit`}>
                              <Edit className="h-4 w-4 mr-2" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => handleDeleteProject(project.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                      {project.description || 'No description'}
                    </p>

                    {/* Progress - USING THE CALCULATED PROGRESS */}
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-xs">
                        <span>Progress</span>
                        <span className="font-medium">{project.progress || 0}%</span>
                      </div>
                      <Progress value={project.progress || 0} className="h-2" />
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 text-center text-xs mb-4">
                      <div>
                        <div className="font-semibold">{project._count?.features || 0}</div>
                        <div className="text-muted-foreground">Features</div>
                      </div>
                      <div>
                        <div className="font-semibold">{project._count?.followers || 0}</div>
                        <div className="text-muted-foreground">Followers</div>
                      </div>
                      <div>
                        <div className="font-semibold">{project._count?.votes || 0}</div>
                        <div className="text-muted-foreground">Votes</div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}
                      </div>
                      <Link href={`/projects/${project.id}`}>
                        <Button size="sm" variant="ghost" className="h-7 text-xs">
                          Open
                          <ChevronRight className="h-3 w-3 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
          // List View
          <div className="space-y-3">
            {currentProjects.map((project) => {
              const daysAgo = Math.floor((new Date().getTime() - new Date(project.createdAt).getTime()) / (1000 * 3600 * 24))
              
              return (
                <Card key={project.id} className="group hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1">
                        <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-lg flex items-center justify-center">
                          {project.logo_url ? (
                            <img 
                              src={project.logo_url} 
                              alt={project.title}
                              className="w-8 h-8 rounded"
                            />
                          ) : (
                            <Eye className="h-6 w-6 text-primary" />
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold truncate group-hover:text-primary transition-colors">
                              {project.title}
                            </h3>
                            <Badge variant="outline" className="text-xs">
                              {project.visibility === 'public' ? (
                                <Globe className="h-2.5 w-2.5 mr-1" />
                              ) : (
                                <Lock className="h-2.5 w-2.5 mr-1" />
                              )}
                              {project.visibility}
                            </Badge>
                          </div>
                          
                          <p className="text-sm text-muted-foreground truncate mb-2">
                            {project.description || 'No description'}
                          </p>
                          
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <TrendingUp className="h-3 w-3" />
                              {project.progress || 0}% complete
                            </div>
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {project._count?.followers || 0} followers
                            </div>
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3" />
                              {project._count?.features || 0} features
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {daysAgo === 0 ? 'Today' : `${daysAgo}d ago`}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <Link href={`/projects/${project.id}`}>
                          <Button size="sm">Open</Button>
                        </Link>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <MoreVertical className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/projects/${project.id}`}>
                                <Eye className="h-4 w-4 mr-2" />
                                View
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/projects/${project.id}/edit`}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDeleteProject(project.id)}
                              className="text-red-600"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-8">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum
              if (totalPages <= 5) {
                pageNum = i + 1
              } else if (currentPage <= 3) {
                pageNum = i + 1
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i
              } else {
                pageNum = currentPage - 2 + i
              }
              
              return (
                <Button
                  key={pageNum}
                  variant={currentPage === pageNum ? "default" : "outline"}
                  size="icon"
                  onClick={() => setCurrentPage(pageNum)}
                  className="w-10"
                >
                  {pageNum}
                </Button>
              )
            })}
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}