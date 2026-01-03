// app/features/page.tsx
'use client'

import { Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import PageWrapper from '@/components/PageWrapper'

const features = [
  {
    category: 'Roadmap Management',
    icon: '🗺️',
    features: [
      'Beautiful interactive roadmaps',
      'Customizable stages & workflows',
      'Drag-and-drop organization',
      'Progress tracking & analytics',
      'Public & private roadmaps',
      'Embeddable roadmap widgets'
    ],
    color: 'from-blue-500 to-cyan-500'
  },
  {
    category: 'Feature Voting',
    icon: '🗳️',
    features: [
      'User voting on features',
      'Priority scoring system',
      'Duplicate detection',
      'Comment threads on features',
      'Anonymous voting options',
      'Export voting data'
    ],
    color: 'from-purple-500 to-pink-500'
  },
  {
    category: 'Collaboration',
    icon: '👥',
    features: [
      'Team collaboration tools',
      '@mentions & notifications',
      'Real-time updates',
      'Guest access controls',
      'Project discussions',
      'Activity timelines'
    ],
    color: 'from-green-500 to-emerald-500'
  },
  {
    category: 'Analytics',
    icon: '📊',
    features: [
      'Progress analytics',
      'User engagement metrics',
      'Vote heatmaps',
      'Feature popularity trends',
      'Export to CSV/PDF',
      'Custom reports'
    ],
    color: 'from-orange-500 to-red-500'
  }
]

const comparison = [
  {
    feature: 'Public Roadmaps',
    flowpitch: true,
    competitor1: false,
    competitor2: true
  },
  {
    feature: 'Feature Voting',
    flowpitch: true,
    competitor1: true,
    competitor2: false
  },
  {
    feature: 'Custom Stages',
    flowpitch: true,
    competitor1: false,
    competitor2: true
  },
  {
    feature: 'Free Forever Plan',
    flowpitch: true,
    competitor1: false,
    competitor2: false
  },
  {
    feature: 'Real-time Updates',
    flowpitch: true,
    competitor1: true,
    competitor2: true
  },
  {
    feature: 'API Access',
    flowpitch: 'Coming Soon',
    competitor1: true,
    competitor2: false
  }
]

export default function FeaturesPage() {
  return (
    <PageWrapper>
         <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="container relative mx-auto px-6 py-20 text-center">
          <Badge className="mb-4">Why FlowPitch?</Badge>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Everything You Need to Build
            <span className="block bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Better Products
            </span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            From idea to execution, FlowPitch provides all the tools product teams need to build with their community.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="gap-2">
                Start Free Today
              </Button>
            </Link>
            <Link href="/explore">
              <Button variant="outline" size="lg" className="gap-2">
                See Live Examples
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Features</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Designed for product teams who want to build transparently
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((category, index) => (
            <Card key={index} className="relative overflow-hidden group hover:shadow-xl transition-shadow">
              <div className={`absolute inset-0 bg-gradient-to-br ${category.color} opacity-5 group-hover:opacity-10 transition-opacity`} />
              <CardHeader>
                <div className="flex items-center gap-4 mb-2">
                  <div className="text-3xl">{category.icon}</div>
                  <CardTitle className="text-xl">{category.category}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {category.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="h-3 w-3 text-primary" />
                      </div>
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="bg-muted/50 py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">See How We Compare</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              FlowPitch combines the best features with transparency at its core
            </p>
          </div>

          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full">
              <thead>
                <tr className="border-b bg-card">
                  <th className="text-left p-4 font-semibold">Feature</th>
                  <th className="text-left p-4 font-semibold text-primary">FlowPitch</th>
                  <th className="text-left p-4 font-semibold">ProductBoard</th>
                  <th className="text-left p-4 font-semibold">Canny</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row, index) => (
                  <tr key={index} className="border-b hover:bg-muted/50">
                    <td className="p-4 font-medium">{row.feature}</td>
                    <td className="p-4">
                      {row.flowpitch === true ? (
                        <Badge variant="default" className="gap-1">
                          <Check className="h-3 w-3" /> Yes
                        </Badge>
                      ) : row.flowpitch === false ? (
                        <span className="text-muted-foreground">No</span>
                      ) : (
                        <Badge variant="outline">{row.flowpitch}</Badge>
                      )}
                    </td>
                    <td className="p-4">
                      {row.competitor1 ? (
                        <Badge variant="secondary">Yes</Badge>
                      ) : (
                        <span className="text-muted-foreground">No</span>
                      )}
                    </td>
                    <td className="p-4">
                      {row.competitor2 ? (
                        <Badge variant="secondary">Yes</Badge>
                      ) : (
                        <span className="text-muted-foreground">No</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Who Uses FlowPitch?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Teams of all sizes trust FlowPitch for their product development
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              title: 'Startups',
              description: 'Build your MVP with user feedback from day one',
              icon: '🚀'
            },
            {
              title: 'SaaS Companies',
              description: 'Keep enterprise customers engaged with your roadmap',
              icon: '💼'
            },
            {
              title: 'Open Source',
              description: 'Let your community guide development priorities',
              icon: '🔓'
            }
          ].map((useCase, index) => (
            <Card key={index} className="text-center">
              <CardContent className="p-8">
                <div className="text-4xl mb-4">{useCase.icon}</div>
                <h3 className="text-xl font-semibold mb-3">{useCase.title}</h3>
                <p className="text-muted-foreground">{useCase.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container mx-auto px-6 py-16 text-center">
        <h2 className="text-3xl md:text-4xl font-bold mb-6">
          Ready to Build Better Products?
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
          Join thousands of product teams who use FlowPitch to build transparently
        </p>
        <Link href="/register">
          <Button size="lg" className="h-12 px-8 text-lg">
            Start Free Today
          </Button>
        </Link>
        <p className="text-sm text-muted-foreground mt-4">
          No credit card required • Free forever plan
        </p>
      </section>
    </div>
    </PageWrapper>
  )
}