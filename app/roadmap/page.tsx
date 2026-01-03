// app/roadmap/page.tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  Zap, 
  Users,
  Star,
  MessageSquare,
  ThumbsUp,
  Rocket,
  Target,
  GitBranch,
  ExternalLink
} from 'lucide-react'
import PageWrapper from '@/components/PageWrapper'

const roadmapItems = [
  {
    status: 'completed',
    title: 'Public Roadmaps',
    description: 'Launch ability to create and share public product roadmaps',
    progress: 100,
    date: 'JUN 2025',
    votes: 124,
    features: [
      'Custom roadmap stages',
      'Public sharing URLs',
      'Embeddable widgets',
      'Progress tracking'
    ]
  },
  {
    status: 'completed',
    title: 'Feature Voting System',
    description: 'Implement user voting on features with priority scoring',
    progress: 100,
    date: 'AUG 2025',
    votes: 89,
    features: [
      'Upvote/downvote features',
      'Comment threads',
      'Anonymous voting',
      'Export voting data'
    ]
  },
  {
    status: 'in-progress',
    title: 'Team Collaboration',
    description: 'Add team features for better collaboration',
    progress: 75,
    date: 'SEP 2025',
    votes: 156,
    features: [
      'Team roles & permissions ✓',
      'Real-time notifications ✓',
      '@mentions system ✓',
      'Guest access (in progress)'
    ]
  },
  {
    status: 'planned',
    title: 'API & Integrations',
    description: 'Build public API and integrate with popular tools',
    progress: 25,
    date: 'Q2 2026',
    votes: 203,
    features: [
      'REST API',
      'Slack integration',
      'GitHub integration',
      'Zapier integration'
    ]
  },
  {
    status: 'planned',
    title: 'Advanced Analytics',
    description: 'Add detailed analytics and reporting features',
    progress: 10,
    date: 'Q3 2026',
    votes: 92,
    features: [
      'Engagement analytics',
      'Custom reports',
      'Export to CSV/PDF',
      'Advanced filtering'
    ]
  },
  {
    status: 'future',
    title: 'Mobile Apps',
    description: 'Native iOS and Android applications',
    progress: 0,
    date: 'Future',
    votes: 67,
    features: [
      'iOS app',
      'Android app',
      'Push notifications',
      'Offline support'
    ]
  }
]

const statusConfig = {
  'completed': {
    label: 'Completed',
    icon: CheckCircle,
    color: 'text-green-500',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    borderColor: 'border-green-200 dark:border-green-800'
  },
  'in-progress': {
    label: 'In Progress',
    icon: Clock,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-blue-200 dark:border-blue-800'
  },
  'planned': {
    label: 'Planned',
    icon: Target,
    color: 'text-purple-500',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20',
    borderColor: 'border-purple-200 dark:border-purple-800'
  },
  'future': {
    label: 'Future Ideas',
    icon: Rocket,
    color: 'text-gray-500',
    bgColor: 'bg-gray-50 dark:bg-gray-900/20',
    borderColor: 'border-gray-200 dark:border-gray-800'
  }
}

export default function RoadmapPage() {
  const [activeStatus, setActiveStatus] = useState<string>('all')

  const filteredItems = activeStatus === 'all' 
    ? roadmapItems 
    : roadmapItems.filter(item => item.status === activeStatus)

  const getStatusCount = (status: string) => {
    return roadmapItems.filter(item => item.status === status).length
  }

  return (
    <PageWrapper>
        <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="container relative mx-auto px-6 py-20 text-center">
          <Badge className="mb-4">Transparent Development</Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            FlowPitch Roadmap
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            See what we're building next. We believe in building in public and sharing our journey with you.
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span>Completed ({getStatusCount('completed')})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              <span>In Progress ({getStatusCount('in-progress')})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-purple-500" />
              <span>Planned ({getStatusCount('planned')})</span>
            </div>
          </div>
        </div>
      </section>

      {/* Status Tabs */}
      <section className="container mx-auto px-6 -mt-8 mb-12">
        <Card className="border-2">
          <CardContent className="p-6">
            <Tabs value={activeStatus} onValueChange={setActiveStatus} className="w-full">
              <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full">
                <TabsTrigger value="all" className="gap-2">
                  <span>All</span>
                  <Badge variant="secondary" className="text-xs">
                    {roadmapItems.length}
                  </Badge>
                </TabsTrigger>
                {Object.entries(statusConfig).map(([status, config]) => {
                  const Icon = config.icon
                  return (
                    <TabsTrigger key={status} value={status} className="gap-2">
                      <Icon className="h-4 w-4" />
                      <span>{config.label}</span>
                      <Badge variant="secondary" className="text-xs">
                        {getStatusCount(status)}
                      </Badge>
                    </TabsTrigger>
                  )
                })}
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>
      </section>

      {/* Roadmap Items */}
      <section className="container mx-auto px-6 pb-20">
        <div className="space-y-8">
          {filteredItems.map((item, index) => {
            const config = statusConfig[item.status as keyof typeof statusConfig]
            const Icon = config.icon
            
            return (
              <Card key={index} className={`border-2 ${config.borderColor} hover:shadow-lg transition-shadow`}>
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start gap-6">
                    {/* Status Badge */}
                    <div className={`${config.bgColor} ${config.borderColor} border rounded-lg p-4 flex flex-col items-center justify-center w-full md:w-40 flex-shrink-0`}>
                      <Icon className={`h-8 w-8 ${config.color} mb-2`} />
                      <span className={`font-medium ${config.color} text-sm`}>
                        {config.label}
                      </span>
                      <span className="text-xs text-muted-foreground mt-1">
                        {item.date}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                        <div>
                          <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                          <p className="text-muted-foreground">{item.description}</p>
                        </div>
                        
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <div className="flex items-center gap-1 text-sm font-medium">
                              <ThumbsUp className="h-4 w-4" />
                              {item.votes}
                            </div>
                            <div className="text-xs text-muted-foreground">Votes</div>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      {item.progress > 0 && (
                        <div className="mb-6">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="font-medium">{item.progress}%</span>
                          </div>
                          <Progress value={item.progress} className="h-2" />
                        </div>
                      )}

                      {/* Features List */}
                      <div>
                        <h4 className="font-medium mb-3 flex items-center gap-2">
                          <GitBranch className="h-4 w-4" />
                          Included Features
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {item.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm">
                              {feature.includes('✓') ? (
                                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                              ) : feature.includes('(in progress)') ? (
                                <Clock className="h-4 w-4 text-blue-500 flex-shrink-0" />
                              ) : (
                                <Target className="h-4 w-4 text-purple-500 flex-shrink-0" />
                              )}
                              <span className={feature.includes('✓') || feature.includes('(in progress)') ? 'text-muted-foreground' : ''}>
                                {feature.replace('✓', '').replace('(in progress)', '').trim()}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}

          {/* No Items */}
          {filteredItems.length === 0 && (
            <Card className="text-center py-12">
              <div className="text-4xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold mb-2">No items found</h3>
              <p className="text-muted-foreground mb-6">
                No roadmap items match your current filter.
              </p>
              <Button onClick={() => setActiveStatus('all')}>
                View All Roadmap Items
              </Button>
            </Card>
          )}
        </div>
      </section>

      {/* How to Vote */}
      <section className="bg-muted/50 py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Help Shape Our Future</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Your feedback helps us prioritize what to build next
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Vote on Features',
                description: 'Upvote features you want to see',
                icon: <ThumbsUp className="h-8 w-8" />,
                action: 'Go to Feature Requests'
              },
              {
                title: 'Submit Ideas',
                description: 'Suggest new features or improvements',
                icon: <MessageSquare className="h-8 w-8" />,
                action: 'Submit an Idea'
              },
              {
                title: 'Join Discussions',
                description: 'Participate in feature discussions',
                icon: <Users className="h-8 w-8" />,
                action: 'View Discussions'
              }
            ].map((item, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="p-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
                  <p className="text-muted-foreground mb-6">{item.description}</p>
                  <Button variant="outline" className="gap-2">
                    {item.action}
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-16 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-6">
          Building in Public
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          We're committed to transparency. Follow our journey and help us build a better product for everyone.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" className="gap-2">
            <Star className="h-5 w-5" />
            Star on GitHub
          </Button>
          <Button variant="outline" size="lg" className="gap-2">
            <MessageSquare className="h-5 w-5" />
            Join Discussion
          </Button>
        </div>
      </section>
    </div>
    </PageWrapper>
  )
}