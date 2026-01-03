// app/changelog/page.tsx
'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  Calendar, 
  Zap, 
  Bug, 
  Sparkles, 
  Users,
  Globe,
  Lock,
  ArrowUp,
  ExternalLink,
  Tag,
  Filter
} from 'lucide-react'
import PageWrapper from '@/components/PageWrapper'

const changelogEntries = [
  {
    version: 'v1.2.0',
    date: 'Nov 15, 2025',
    title: 'Team Collaboration Update',
    type: 'feature',
    description: 'Major update focusing on team features and collaboration tools.',
    changes: [
      {
        type: 'feature',
        title: 'Team Roles & Permissions',
        description: 'Added customizable team roles with granular permissions',
        impact: 'high'
      },
      {
        type: 'feature', 
        title: 'Real-time Notifications',
        description: 'Instant updates for comments, votes, and status changes',
        impact: 'medium'
      },
      {
        type: 'improvement',
        title: 'Performance Optimizations',
        description: 'Reduced page load times by 40% across the platform',
        impact: 'medium'
      },
      {
        type: 'bug',
        title: 'Fixed Vote Counting',
        description: 'Resolved issue with duplicate vote counting in analytics',
        impact: 'low'
      }
    ],
    stats: {
      features: 3,
      improvements: 5,
      bugs: 8
    }
  },
  {
    version: 'v1.1.0',
    date: 'Sep 28, 2025',
    title: 'Public Roadmaps Launch',
    type: 'major',
    description: 'Launch of public roadmap sharing and embed features.',
    changes: [
      {
        type: 'feature',
        title: 'Public Roadmap Sharing',
        description: 'Share your roadmap publicly with customizable URLs',
        impact: 'high'
      },
      {
        type: 'feature',
        title: 'Embeddable Widgets',
        description: 'Embed roadmaps on your website or documentation',
        impact: 'medium'
      },
      {
        type: 'feature',
        title: 'Custom Domain Support',
        description: 'Use your own domain for public roadmap links',
        impact: 'low'
      }
    ],
    stats: {
      features: 3,
      improvements: 2,
      bugs: 5
    }
  },
  {
    version: 'v1.0.0',
    date: 'January , 2026',
    title: 'Initial Launch',
    type: 'major',
    description: 'Official launch of FlowPitch with core roadmap features.',
    changes: [
      {
        type: 'feature',
        title: 'Basic Roadmap Creation',
        description: 'Create and manage product roadmaps with stages',
        impact: 'high'
      },
      {
        type: 'feature',
        title: 'Feature Voting',
        description: 'Users can vote on features and suggestions',
        impact: 'high'
      },
      {
        type: 'feature',
        title: 'Progress Tracking',
        description: 'Track progress across projects and features',
        impact: 'medium'
      }
    ],
    stats: {
      features: 8,
      improvements: 12,
      bugs: 15
    }
  }
]

const typeConfig = {
  'feature': {
    label: 'New Feature',
    icon: Sparkles,
    color: 'text-green-600',
    bgColor: 'bg-green-50 dark:bg-green-900/20'
  },
  'improvement': {
    label: 'Improvement',
    icon: ArrowUp,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20'
  },
  'bug': {
    label: 'Bug Fix',
    icon: Bug,
    color: 'text-red-600',
    bgColor: 'bg-red-50 dark:bg-red-900/20'
  },
  'major': {
    label: 'Major Release',
    icon: Zap,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 dark:bg-purple-900/20'
  }
}

export default function ChangelogPage() {
  const [activeFilter, setActiveFilter] = useState<string>('all')

  return (
    <PageWrapper>
        <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="container relative mx-auto px-6 py-20 text-center">
          <Badge className="mb-4">What's New</Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Changelog
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Follow our journey. Every update, improvement, and fix we ship to make FlowPitch better.
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-green-600" />
              <span>Latest: v1.2.0</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>Updated March 15, 2024</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="container mx-auto px-6 -mt-8 mb-12">
        <Card className="border-2">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  label: 'Total Releases',
                  value: '12',
                  description: 'Since launch'
                },
                {
                  label: 'Features Shipped',
                  value: '48',
                  description: 'New capabilities added'
                },
                {
                  label: 'Bugs Fixed',
                  value: '156',
                  description: 'Issues resolved'
                }
              ].map((stat, index) => (
                <div key={index} className="text-center">
                  <div className="text-3xl font-bold mb-2">{stat.value}</div>
                  <div className="text-sm font-medium">{stat.label}</div>
                  <div className="text-xs text-muted-foreground mt-1">{stat.description}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Changelog Entries */}
      <section className="container mx-auto px-6 pb-20">
        <div className="max-w-4xl mx-auto space-y-12">
          {changelogEntries.map((entry, index) => {
            const typeConfigEntry = typeConfig[entry.type as keyof typeof typeConfig]
            const TypeIcon = typeConfigEntry.icon

            return (
              <div key={index} className="relative">
                {/* Version Line */}
                <div className="flex items-center gap-4 mb-8">
                  <div className="flex items-center gap-3">
                    <div className={`${typeConfigEntry.bgColor} ${typeConfigEntry.color} border rounded-lg px-4 py-2 flex items-center gap-2`}>
                      <TypeIcon className="h-4 w-4" />
                      <span className="font-semibold">{entry.version}</span>
                    </div>
                    <div className="text-sm text-muted-foreground flex items-center gap-2">
                      <Calendar className="h-3 w-3" />
                      {entry.date}
                    </div>
                  </div>
                  
                  {/* Stats */}
                  <div className="flex items-center gap-3 ml-auto">
                    {entry.stats.features > 0 && (
                      <Badge variant="outline" className="gap-1">
                        <Sparkles className="h-3 w-3" />
                        {entry.stats.features}
                      </Badge>
                    )}
                    {entry.stats.improvements > 0 && (
                      <Badge variant="outline" className="gap-1">
                        <ArrowUp className="h-3 w-3" />
                        {entry.stats.improvements}
                      </Badge>
                    )}
                    {entry.stats.bugs > 0 && (
                      <Badge variant="outline" className="gap-1">
                        <Bug className="h-3 w-3" />
                        {entry.stats.bugs}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Entry Card */}
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-8">
                    <h3 className="text-2xl font-bold mb-3">{entry.title}</h3>
                    <p className="text-muted-foreground mb-6">{entry.description}</p>

                    {/* Changes List */}
                    <div className="space-y-4">
                      {entry.changes.map((change, changeIndex) => {
                        const changeTypeConfig = typeConfig[change.type as keyof typeof typeConfig]
                        const ChangeIcon = changeTypeConfig.icon

                        return (
                          <div key={changeIndex} className="flex items-start gap-4 p-4 rounded-lg hover:bg-muted/50 transition-colors">
                            <div className={`${changeTypeConfig.bgColor} rounded-lg p-2 flex-shrink-0`}>
                              <ChangeIcon className={`h-5 w-5 ${changeTypeConfig.color}`} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-1">
                                <h4 className="font-semibold">{change.title}</h4>
                                <Badge 
                                  variant={
                                    change.impact === 'high' ? 'default' :
                                    change.impact === 'medium' ? 'secondary' : 'outline'
                                  }
                                  className="text-xs"
                                >
                                  {change.impact === 'high' ? 'High Impact' :
                                   change.impact === 'medium' ? 'Medium Impact' : 'Low Impact'}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{change.description}</p>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>

                {/* Connecting Line (except last) */}
                {index < changelogEntries.length - 1 && (
                  <div className="absolute left-6 top-full h-6 w-0.5 bg-border -bottom-6" />
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* Subscribe */}
      <section className="bg-muted/50 py-16">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Stay Updated</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Get notified about new releases and updates
          </p>
          <div className="max-w-md mx-auto">
            <form className="flex gap-2">
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 px-4 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <Button type="submit" className="gap-2">
                Subscribe
                <ExternalLink className="h-4 w-4" />
              </Button>
            </form>
            <p className="text-xs text-muted-foreground mt-3">
              We'll only send you major release announcements. No spam.
            </p>
          </div>
        </div>
      </section>
    </div>
    </PageWrapper>
  )
}