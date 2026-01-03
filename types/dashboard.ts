// types/dashboard.ts
export interface DashboardSummary {
  totalProjects: number
  totalFeatures: number
  totalVotes: number
  engagementScore: number
  completionRate: number
  followersCount: number
}

export interface ProgressAnalytics {
  overallProgress: number
  projectsProgress: Array<{
    id: string
    title: string
    progress: number
    color: string
    featureCount: number
    followerCount: number
  }>
  featureStatus: {
    completed: number
    in_progress: number
    under_review: number
    open: number
    rejected: number
  }
}

export interface RecentActivity {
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
}

export interface ProjectsOverview {
  owned: any[]
  collaborating: any[]
  trending: any[]
  needingAttention: any[]
}

export interface QuickStats {
  featuresThisPeriod: number
  commentsThisPeriod: number
  votesThisPeriod: number
  newFollowers: number
  timeframe: string
}

export interface UserDashboardResponse {
  summary: DashboardSummary
  progress: ProgressAnalytics
  recentActivity: RecentActivity[]
  projects: ProjectsOverview
  followedProjects: any[]
  quickStats: QuickStats
  insights: string[]
}

export interface ProjectAnalytics {
  completionRate: number
  avgVotesPerFeature: string
  engagementRate: number
  priorityBreakdown: {
    high: number
    medium: number
    low: number
  }
}

export interface ProjectDashboardResponse {
  project: any
  analytics: ProjectAnalytics
}