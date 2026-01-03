'use client'

import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  TrendingUp, 
  Users, 
  Clock, 
  Plus, 
  Eye,
  MessageSquare,
  ThumbsUp,
  Rocket,
  Target,
  BarChart3,
  Activity,
  Sparkles,
  Globe,
  Lock,
  Bell,
  Filter,
  Search,
  Calendar,
  GitBranch,
  CheckCircle,
  AlertCircle,
  PauseCircle,
  Menu,
  X
} from 'lucide-react'

interface DashboardData {
  summary: {
    totalProjects: number
    totalFeatures: number
    totalVotes: number
    engagementScore: number
    completionRate: number
    followersCount: number
  }
  progress: {
    overallProgress: number
    projectsProgress: Array<{
      id: string
      title: string
      progress: number
      color: string
      featureCount: number
      followerCount: number
      visibility: 'public' | 'private'
    }>
    featureStatus: {
      completed: number
      in_progress: number
      under_review: number
      open: number
      rejected: number
    }
  }
  recentActivity: Array<{
    id: string
    type: string
    user: {
      id: string
      name: string
      username: string
      avatar_url: string
    }
    project?: {
      id: string
      title: string
      slug: string
    }
    timestamp: string
    metadata: any
  }>
  projects: {
    owned: any[]
    collaborating: any[]
    trending: any[]
    needingAttention: any[]
  }
  followedProjects: any[]
  quickStats: {
    featuresThisPeriod: number
    commentsThisPeriod: number
    votesThisPeriod: number
    newFollowers: number
    timeframe: string
  }
  insights: string[]
  notifications: any[]
}

// Helper function outside component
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

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const { user, token, isLoading: authLoading } = useAuth()

  useEffect(() => {
    if (!authLoading) {
      if (token && user) {
        fetchDashboardData()
      } else {
        setLoading(false)
        setError('Please sign in to access dashboard')
      }
    }
  }, [token, user, authLoading])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError('')
      
      const dashboardResponse = await api.dashboard.getUserDashboard(token!)
      const notificationsResponse = await api.notifications.getUserNotifications(token!, { 
        limit: 10, 
        unreadOnly: true 
      })
      
      setDashboardData({
        ...dashboardResponse.data,
        notifications: notificationsResponse.data?.notifications || []
      })
      
    } catch (err: any) {
      console.error('Dashboard fetch failed:', err)
      
      if (err.status === 401 || err.message.includes('token') || err.message.includes('auth')) {
        setError('Session expired. Please sign in again.')
      } else {
        setError(err.message || 'Failed to load dashboard data')
      }
    } finally {
      setLoading(false)
    }
  }

  // Calculate actual overall progress
  const calculateActualOverallProgress = useMemo(() => {
    if (!dashboardData) return 0
    
    const allProjects = [
      ...dashboardData.projects.owned,
      ...dashboardData.projects.collaborating
    ]
    
    if (allProjects.length === 0) return 0
    
    let totalWeightedProgress = 0
    let totalFeatures = 0
    
    allProjects.forEach(project => {
      const projectFeatures = project._count?.features || 0
      const projectProgress = calculateProjectProgress(project)
      
      totalWeightedProgress += projectProgress * projectFeatures
      totalFeatures += projectFeatures
    })
    
    return totalFeatures > 0 ? Math.round(totalWeightedProgress / totalFeatures) : 0
  }, [dashboardData])

  // Calculate feature status counts
  const calculateFeatureStatusCounts = useMemo(() => {
    if (!dashboardData) return {
      completed: 0,
      in_progress: 0,
      under_review: 0,
      open: 0,
      rejected: 0
    }
    
    const allProjects = [
      ...dashboardData.projects.owned,
      ...dashboardData.projects.collaborating
    ]
    
    const counts = {
      completed: 0,
      in_progress: 0,
      under_review: 0,
      open: 0,
      rejected: 0
    }
    
    allProjects.forEach(project => {
      const stageFeatures = project.stages?.flatMap((stage: any) => stage.features || []) || []
      const rootFeatures = project.features || []
      const allFeatures = [...stageFeatures, ...rootFeatures]
      
      allFeatures.forEach((feature: any) => {
        const status = feature?.status?.toLowerCase() || 'open'
        
        if (status === 'completed') counts.completed++
        else if (status === 'in_progress') counts.in_progress++
        else if (status === 'under_review') counts.under_review++
        else if (status === 'rejected') counts.rejected++
        else counts.open++
      })
    })
    
    return counts
  }, [dashboardData])

  if (authLoading) {
    return <DashboardSkeleton />
  }

  if (!token || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-4xl sm:text-6xl mb-4">🔒</div>
          <h2 className="text-lg sm:text-2xl font-bold mb-2">Authentication Required</h2>
          <p className="text-xs sm:text-muted-foreground mb-6">Please sign in to access the dashboard</p>
          <Link href="/login">
            <Button size="lg" className="text-sm sm:text-base">Sign In</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (loading) {
    return <DashboardSkeleton />
  }

  if (error && !dashboardData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-4xl sm:text-6xl mb-4">😵</div>
          <h2 className="text-lg sm:text-2xl font-bold mb-2">Failed to load dashboard</h2>
          <p className="text-xs sm:text-muted-foreground mb-6">{error}</p>
          <Button onClick={fetchDashboardData} size="lg" className="text-sm sm:text-base">Try Again</Button>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-4xl sm:text-6xl mb-4">😵</div>
          <h2 className="text-lg sm:text-2xl font-bold mb-2">No dashboard data</h2>
          <p className="text-xs sm:text-muted-foreground mb-6">Unable to load your dashboard information</p>
          <Button onClick={fetchDashboardData} size="lg" className="text-sm sm:text-base">Try Again</Button>
        </div>
      </div>
    )
  }

  // Filter projects based on active tab and search
  const getFilteredProjects = () => {
    let projects = [
      ...dashboardData.projects.owned,
      ...dashboardData.projects.collaborating
    ]

    switch (activeTab) {
      case 'owned':
        projects = dashboardData.projects.owned
        break
      case 'collaborating':
        projects = dashboardData.projects.collaborating
        break
      case 'public':
        projects = projects.filter(p => p.visibility === 'public')
        break
      case 'private':
        projects = projects.filter(p => p.visibility === 'private')
        break
      case 'all':
      default:
        break
    }

    if (searchQuery) {
      projects = projects.filter(project =>
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    return projects
  }

  const { summary, recentActivity, projects, followedProjects, quickStats, insights, notifications } = dashboardData
  const filteredProjects = getFilteredProjects()
  const actualProgress = calculateActualOverallProgress
  const featureStatusCounts = calculateFeatureStatusCounts

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="border-b border-border lg:hidden">
        <div className="container mx-auto px-3 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-md hover:bg-accent"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
              <h1 className="text-lg font-bold truncate max-w-[150px]">
                Dashboard
              </h1>
            </div>
            <div className="flex items-center gap-2">
              {notifications.length > 0 && (
                <Link href="/dashboard/notifications">
                  <Button variant="ghost" size="icon" className="relative w-8 h-8">
                    <Bell className="w-4 h-4" />
                    <Badge className="absolute -top-1 -right-1 px-1 min-w-[16px] h-4 text-[10px]">
                      {notifications.length}
                    </Badge>
                  </Button>
                </Link>
              )}
              <Link href="/projects/create">
                <Button size="sm" className="w-8 h-8 p-0">
                  <Plus className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
          
          {/* Mobile Welcome Message */}
          <div className="mt-3">
            <p className="text-xs text-muted-foreground">
              Welcome back, <span className="font-medium text-primary">{user?.name}</span>
            </p>
          </div>
        </div>
      </header>

      {/* Desktop Header */}
      <header className="border-b border-border hidden lg:block">
        <div className="container mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-xl sm:text-3xl font-bold truncate">
                Welcome back, <span className="bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">{user?.name}!</span>
              </h1>
              <p className="text-xs sm:text-muted-foreground mt-1 sm:mt-2">
                Manage your roadmaps and stay updated with your projects.
              </p>
            </div>
            <div className="flex items-center gap-3 self-end sm:self-auto">
              {notifications.length > 0 && (
                <Link href="/dashboard/notifications">
                  <Button variant="outline" size="icon" className="relative">
                    <Bell className="w-4 h-4" />
                    <Badge className="absolute -top-2 -right-2 px-1 min-w-[20px] h-5 text-xs">
                      {notifications.length}
                    </Badge>
                  </Button>
                </Link>
              )}
              <Link href="/projects/create">
                <Button className="bg-primary hover:bg-primary/90 gap-2 text-sm">
                  <Plus className="w-4 h-4" />
                  New Project
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-background/95 backdrop-blur-sm z-50 lg:hidden">
          <div className="container mx-auto px-4 py-6">
            <div className="flex flex-col space-y-4">
              <Button variant="ghost" className="justify-start" asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <Button variant="ghost" className="justify-start" asChild>
                <Link href="/projects">Projects</Link>
              </Button>
              <Button variant="ghost" className="justify-start" asChild>
                <Link href="/dashboard/notifications">Notifications</Link>
              </Button>
              <Button variant="ghost" className="justify-start" asChild>
                <Link href="/profile">Profile</Link>
              </Button>
              <div className="pt-4 border-t">
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/projects/create">
                    <Plus className="w-4 h-4 mr-2" />
                    New Project
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container mx-auto px-3 sm:px-4 lg:px-6 py-4 sm:py-6 lg:py-8 space-y-4 sm:space-y-6 lg:space-y-8">
        {/* Summary Stats - Improved for mobile */}
        <section>
          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 lg:gap-6">
            <StatCard
              title="Total Projects"
              value={summary.totalProjects}
              icon={<Rocket className="w-4 h-4 sm:w-5 sm:h-5" />}
              description="Your roadmaps"
              trend={`${projects.owned.length} owned, ${projects.collaborating.length} collaborating`}
              isCompact
            />
            <StatCard
              title="Features"
              value={summary.totalFeatures}
              icon={<Target className="w-4 h-4 sm:w-5 sm:h-5" />}
              description="Your contributions"
              trend="+5 this week"
              isCompact
            />
            <StatCard
              title="Engagement"
              value={summary.engagementScore}
              icon={<Activity className="w-4 h-4 sm:w-5 sm:h-5" />}
              description="Community activity"
              trend="Very Active"
              isPercentage
              isCompact
            />
            <StatCard
              title="Completion"
              value={actualProgress}
              icon={<BarChart3 className="w-4 h-4 sm:w-5 sm:h-5" />}
              description="Overall progress"
              trend="On track"
              isPercentage
              isCompact
            />
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Left Column - Projects & Progress */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6 lg:space-y-8">
            {/* Quick Stats & Notifications */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 lg:gap-6">
              <Card className="h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                    <Sparkles className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span>This {quickStats.timeframe}'s Activity</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                    <div className="text-center p-2">
                      <div className="text-base sm:text-xl font-bold text-primary">{quickStats.featuresThisPeriod}</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">Features</div>
                    </div>
                    <div className="text-center p-2">
                      <div className="text-base sm:text-xl font-bold text-primary">{quickStats.commentsThisPeriod}</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">Comments</div>
                    </div>
                    <div className="text-center p-2">
                      <div className="text-base sm:text-xl font-bold text-primary">{quickStats.votesThisPeriod}</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">Votes</div>
                    </div>
                    <div className="text-center p-2">
                      <div className="text-base sm:text-xl font-bold text-primary">{quickStats.newFollowers}</div>
                      <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">Followers</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Notifications Preview */}
              <Card className="h-full">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm sm:text-base">
                    <Bell className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span>Recent Notifications</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 space-y-2">
                  {notifications.slice(0, 3).map((notification) => (
                    <NotificationItem key={notification.id} notification={notification} />
                  ))}
                  {notifications.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-2">
                      No new notifications
                    </p>
                  )}
                  {notifications.length > 3 && (
                    <Link href="/dashboard/notifications">
                      <Button variant="outline" size="sm" className="w-full text-xs h-8">
                        View All
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Projects Section with Tabs */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:items-center justify-between">
                  <div>
                    <CardTitle className="text-base sm:text-lg">My Projects</CardTitle>
                    <CardDescription className="text-xs sm:text-sm">
                      {filteredProjects.length} roadmaps you own or collaborate on
                    </CardDescription>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row gap-2">
                    {/* Search Input */}
                    <div className="relative">
                      <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground w-3 h-3 sm:w-4 sm:h-4" />
                      <input
                        type="text"
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-7 pr-3 py-1.5 border rounded-md text-xs w-full sm:w-40"
                      />
                    </div>
                  </div>
                </div>

                {/* Project Tabs - Mobile optimized */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mt-3">
                  <TabsList className="grid grid-cols-3 sm:grid-cols-5 w-full h-auto">
                    <TabsTrigger value="all" className="text-[10px] sm:text-xs py-1.5 px-1">All</TabsTrigger>
                    <TabsTrigger value="owned" className="text-[10px] sm:text-xs py-1.5 px-1">Owned</TabsTrigger>
                    <TabsTrigger value="collaborating" className="text-[10px] sm:text-xs py-1.5 px-1">Collab</TabsTrigger>
                    <TabsTrigger value="public" className="text-[10px] sm:text-xs py-1.5 px-1">Public</TabsTrigger>
                    <TabsTrigger value="private" className="text-[10px] sm:text-xs py-1.5 px-1">Private</TabsTrigger>
                  </TabsList>
                </Tabs>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                {filteredProjects.map((project) => {
                  const projectProgress = calculateProjectProgress(project)
                  return (
                    <ProjectItem key={project.id} project={project} progress={projectProgress} />
                  )
                })}
                {filteredProjects.length === 0 && (
                  <div className="text-center py-6">
                    <Rocket className="w-8 h-8 sm:w-12 sm:h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-xs sm:text-muted-foreground mb-2">No projects found</p>
                    <Link href="/projects/create">
                      <Button variant="outline" size="sm" className="text-xs h-8">
                        Create First Project
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Progress Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Progress Overview</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Track your roadmap completion</CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span>Overall Progress</span>
                      <span className="font-medium">{actualProgress}%</span>
                    </div>
                    <Progress value={actualProgress} className="h-1.5 sm:h-2" />
                  </div>
                  
                  {/* Feature Status Grid - Mobile optimized */}
                  <div className="grid grid-cols-5 gap-1 sm:gap-2">
                    <div className="text-center p-2 bg-green-50 dark:bg-green-900/20 rounded-md border border-green-200 dark:border-green-800">
                      <div className="text-sm sm:text-lg font-bold text-green-600 dark:text-green-400">{featureStatusCounts.completed}</div>
                      <div className="text-[10px] sm:text-xs text-green-600 dark:text-green-400 mt-0.5">Done</div>
                    </div>
                    <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-200 dark:border-blue-800">
                      <div className="text-sm sm:text-lg font-bold text-blue-600 dark:text-blue-400">{featureStatusCounts.in_progress}</div>
                      <div className="text-[10px] sm:text-xs text-blue-600 dark:text-blue-400 mt-0.5">Progress</div>
                    </div>
                    <div className="text-center p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded-md border border-yellow-200 dark:border-yellow-800">
                      <div className="text-sm sm:text-lg font-bold text-yellow-600 dark:text-yellow-400">{featureStatusCounts.under_review}</div>
                      <div className="text-[10px] sm:text-xs text-yellow-600 dark:text-yellow-400 mt-0.5">Review</div>
                    </div>
                    <div className="text-center p-2 bg-gray-50 dark:bg-gray-900/20 rounded-md border border-gray-200 dark:border-gray-800">
                      <div className="text-sm sm:text-lg font-bold text-gray-600 dark:text-gray-400">{featureStatusCounts.open}</div>
                      <div className="text-[10px] sm:text-xs text-gray-600 dark:text-gray-400 mt-0.5">Open</div>
                    </div>
                    <div className="text-center p-2 bg-red-50 dark:bg-red-900/20 rounded-md border border-red-200 dark:border-red-800">
                      <div className="text-sm sm:text-lg font-bold text-red-600 dark:text-red-400">{featureStatusCounts.rejected}</div>
                      <div className="text-[10px] sm:text-xs text-red-600 dark:text-red-400 mt-0.5">No</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Activity & Insights */}
          <div className="space-y-4 sm:space-y-6 lg:space-y-8">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Recent Activity</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Latest updates</CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                {recentActivity.slice(0, 4).map((activity) => (
                  <ActivityItem key={activity.id} activity={activity} />
                ))}
                {recentActivity.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-3">No recent activity</p>
                )}
              </CardContent>
            </Card>

            {/* Personal Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Personal Insights</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Tips for you</CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-2">
                {insights.slice(0, 2).map((insight, index) => (
                  <div key={index} className="flex items-start gap-2 p-2 bg-primary/5 rounded-md">
                    <Sparkles className="w-3 h-3 text-primary mt-0.5 flex-shrink-0" />
                    <p className="text-xs leading-relaxed">{insight}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Followed Projects */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Following</CardTitle>
                <CardDescription className="text-xs sm:text-sm">Projects you follow</CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-2">
                {followedProjects.slice(0, 3).map((project) => {
                  const progress = calculateProjectProgress(project)
                  return (
                    <Link key={project.id} href={`/projects/${project.id}`}>
                      <div className="flex items-center gap-2 p-2 hover:bg-accent rounded-md transition-colors cursor-pointer">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-primary/10 rounded flex items-center justify-center flex-shrink-0">
                          {project.logo_url ? (
                            <img src={project.logo_url} alt={project.title} className="w-4 h-4 sm:w-6 sm:h-6 rounded" />
                          ) : (
                            <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium truncate">{project.title}</p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">{progress}% complete</p>
                        </div>
                      </div>
                    </Link>
                  )
                })}
                {followedProjects.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center py-3">Not following any projects</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

// Component: Notification Item
function NotificationItem({ notification }: { notification: any }) {
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_feature': return <Plus className="w-3 h-3" />
      case 'status_update': return <Activity className="w-3 h-3" />
      case 'new_comment': return <MessageSquare className="w-3 h-3" />
      case 'new_follower': return <Users className="w-3 h-3" />
      default: return <Bell className="w-3 h-3" />
    }
  }

  return (
    <div className="flex items-start gap-2 p-1.5 rounded hover:bg-accent transition-colors">
      <div className="p-1.5 rounded-full bg-accent text-primary flex-shrink-0">
        {getNotificationIcon(notification.type)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs line-clamp-2">{notification.message}</p>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          {new Date(notification.createdAt).toLocaleDateString()}
        </p>
      </div>
      {!notification.read && (
        <div className="w-1.5 h-1.5 bg-primary rounded-full flex-shrink-0 mt-1" />
      )}
    </div>
  )
}

// Component: Stat Card - Mobile optimized
function StatCard({ title, value, icon, description, trend, isPercentage = false, isCompact = false }: {
  title: string
  value: number
  icon: React.ReactNode
  description: string
  trend: string
  isPercentage?: boolean
  isCompact?: boolean
}) {
  return (
    <Card className="relative overflow-hidden h-full">
      <CardContent className={`${isCompact ? 'p-3' : 'p-4 sm:p-6'}`}>
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className={`${isCompact ? 'text-[10px]' : 'text-xs sm:text-sm'} font-medium text-muted-foreground truncate`}>
              {title}
            </p>
            <p className={`${isCompact ? 'text-base sm:text-xl' : 'text-xl sm:text-2xl'} font-bold mt-0.5`}>
              {isPercentage ? `${value}%` : value.toLocaleString()}
            </p>
            <p className={`${isCompact ? 'text-[10px]' : 'text-xs'} text-muted-foreground mt-0.5 truncate`}>
              {description}
            </p>
          </div>
          <div className="text-primary ml-2 flex-shrink-0">
            {icon}
          </div>
        </div>
        <div className="flex items-center gap-1 mt-2">
          <TrendingUp className="w-2.5 h-2.5 text-green-500" />
          <span className={`${isCompact ? 'text-[10px]' : 'text-xs'} text-green-500 truncate`}>
            {trend}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

// Component: Project Item - Mobile optimized
function ProjectItem({ project, progress }: { project: any, progress: number }) {
  return (
    <Link href={`/projects/${project.id}`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2.5 sm:p-3 hover:bg-accent rounded-md transition-colors cursor-pointer group">
        <div className="flex items-center gap-2 mb-2 sm:mb-0">
          <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-br from-primary/20 to-primary/10 rounded-md flex items-center justify-center group-hover:scale-105 transition-transform flex-shrink-0">
            {project.logo_url ? (
              <img src={project.logo_url} alt={project.title} className="w-3 h-3 sm:w-4 sm:h-4 rounded" />
            ) : (
              <Rocket className="w-3 h-3 sm:w-4 sm:h-4 text-primary" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1 mb-0.5">
              <p className="text-xs sm:text-sm font-medium group-hover:text-primary transition-colors truncate">
                {project.title}
              </p>
              <Badge variant={project.visibility === 'public' ? 'default' : 'secondary'} className="text-[10px] h-4 px-1">
                {project.visibility === 'public' ? <Globe className="w-2 h-2 mr-0.5" /> : <Lock className="w-2 h-2 mr-0.5" />}
                <span className="hidden xs:inline">
                  {project.visibility === 'public' ? 'Public' : 'Private'}
                </span>
                <span className="xs:hidden">
                  {project.visibility === 'public' ? 'Pub' : 'Priv'}
                </span>
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] sm:text-xs text-muted-foreground">
              <span>{project._count?.features || 0} features</span>
              <span>•</span>
              <span>{project._count?.followers || 0} followers</span>
              {project.owner && (
                <>
                  <span>•</span>
                  <span className="hidden sm:inline">Owner: {project.owner.name}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-2">
          <div className="w-16 sm:w-20">
            <Progress value={progress} className="h-1.5 sm:h-2" />
          </div>
          <Badge variant="secondary" className="text-[10px] h-5 px-1.5">
            {progress}%
          </Badge>
        </div>
      </div>
    </Link>
  )
}

// Component: Activity Item - Mobile optimized
function ActivityItem({ activity }: { activity: any }) {
  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'FEATURE_CREATED': return <Plus className="w-3 h-3" />
      case 'COMMENT_ADDED': return <MessageSquare className="w-3 h-3" />
      case 'VOTE_ADDED': return <ThumbsUp className="w-3 h-3" />
      default: return <Activity className="w-3 h-3" />
    }
  }

  return (
    <div className="flex items-start gap-2">
      <div className="p-1.5 rounded-full bg-accent text-primary flex-shrink-0">
        {getActivityIcon(activity.type)}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs">
          <span className="font-medium">{activity.user.name}</span>
          {' '}{activity.type.toLowerCase().replace(/_/g, ' ').slice(0, 20)}
          {activity.project && (
            <span className="font-medium"> in {activity.project.title.slice(0, 15)}...</span>
          )}
        </p>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          {new Date(activity.timestamp).toLocaleDateString()}
        </p>
      </div>
    </div>
  )
}

// Component: Dashboard Skeleton - Mobile optimized
function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="container mx-auto px-3 py-3">
          <div className="flex items-center justify-between">
            <div className="space-y-2 flex-1">
              <div className="h-5 bg-muted rounded w-32 animate-pulse" />
              <div className="h-3 bg-muted rounded w-48 animate-pulse" />
            </div>
            <div className="h-8 bg-muted rounded w-24 animate-pulse" />
          </div>
        </div>
      </header>

      <div className="container mx-auto px-3 py-4 space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-3">
                <div className="h-3 bg-muted rounded w-16 mb-3" />
                <div className="h-5 bg-muted rounded w-12 mb-2" />
                <div className="h-2 bg-muted rounded w-24" />
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-24" />
                </CardHeader>
                <CardContent>
                  <div className="h-16 bg-muted rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-24" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[...Array(3)].map((_, j) => (
                      <div key={j} className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-muted rounded-full" />
                        <div className="flex-1 space-y-1">
                          <div className="h-2 bg-muted rounded w-full" />
                          <div className="h-1.5 bg-muted rounded w-3/4" />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}