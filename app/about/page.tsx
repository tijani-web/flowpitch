// app/about/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { 
  Rocket, 
  Users, 
  Sparkles, 
  Globe, 
  Heart,
  GitBranch,
  Zap,
  Target
} from 'lucide-react'
import PageWrapper from '@/components/PageWrapper'

export const metadata: Metadata = {
  title: 'About FlowPitch - Build Your Product Together',
  description: 'Learn about our mission to make product development collaborative and transparent.',
}

const team = [
  {
    name: 'Basit Tijani',
    role: 'Founder & Developer',
    bio: 'Building tools that help teams collaborate better.',
    avatar: 'BT',
    links: {
      github: 'https://github.com/tijani-web',
      linkedin: 'https://www.linkedin.com/in/basit-tijani/',
      twitter: 'https://x.com/tijani_web',
    }
  },
  // Add more team members if needed
]

const values = [
  {
    icon: <Users className="h-8 w-8" />,
    title: 'Community First',
    description: 'We believe the best products are built with user feedback at every step.'
  },
  {
    icon: <Sparkles className="h-8 w-8" />,
    title: 'Transparency',
    description: 'Public roadmaps build trust and create better alignment between teams and users.'
  },
  {
    icon: <GitBranch className="h-8 w-8" />,
    title: 'Collaboration',
    description: 'Great products emerge when teams and communities work together.'
  },
  {
    icon: <Zap className="h-8 w-8" />,
    title: 'Simplicity',
    description: 'Complex problems deserve simple, elegant solutions.'
  }
]

export default function AboutPage() {
  return (
   <PageWrapper>
     <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-primary/5" />
        <div className="container relative mx-auto px-6 py-20 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/70 mb-6">
            <Rocket className="h-8 w-8 text-white" />
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Building the Future of 
            <span className="block bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Product Collaboration
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            FlowPitch helps product teams build better products by making roadmap planning transparent and collaborative.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/explore">
              <Button size="lg" className="gap-2">
                <Globe className="h-4 w-4" />
                Explore Public Roadmaps
              </Button>
            </Link>
            <Link href="/register">
              <Button variant="outline" size="lg" className="gap-2">
                <Heart className="h-4 w-4" />
                Join Our Community
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Story</h2>
            <p className="text-lg text-muted-foreground">
              How FlowPitch came to be
            </p>
          </div>
          
          <div className="prose prose-lg dark:prose-invert max-w-none">
            <p>
              FlowPitch was born from a simple observation: the best products aren't built in isolation. They're created through continuous dialogue between builders and users.
            </p>
            
            <p>
              We noticed that many product teams struggled with:
            </p>
            
            <ul>
              <li>Feature requests scattered across emails, support tickets, and Slack</li>
              <li>No clear way to prioritize what to build next</li>
              <li>Users feeling disconnected from the product roadmap</li>
              <li>Teams wasting time guessing what users really want</li>
            </ul>
            
            <p>
              So we built FlowPitch — a platform where product teams can create beautiful, interactive roadmaps, collect feature ideas directly from users, and let the community vote on what matters most.
            </p>
            
            <p>
              Today, we're helping hundreds of teams build products their users love, with transparency and collaboration at the core.
            </p>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="bg-primary/5 py-16">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Values</h2>
            <p className="text-lg text-muted-foreground">
              The principles that guide everything we do
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {values.map((value, index) => (
              <Card key={index} className="text-center border-2 hover:border-primary/30 transition-colors">
                <CardContent className="p-8">
                  <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 text-primary mb-6">
                    {value.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="container mx-auto px-6 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Meet Our Team</h2>
            <p className="text-lg text-muted-foreground">
              The people behind FlowPitch
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {team.map((person, index) => (
              <Card key={index} className="text-center hover:shadow-xl transition-shadow">
                <CardContent className="p-8">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 text-2xl font-bold text-primary mb-4">
                    {person.avatar}
                  </div>
                  
                  <h3 className="text-xl font-semibold mb-2">{person.name}</h3>
                  <p className="text-primary font-medium mb-3">{person.role}</p>
                  <p className="text-muted-foreground mb-6">{person.bio}</p>
                  
                  <div className="flex justify-center space-x-4">
                    <a 
                      href={person.links.github} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                      aria-label="GitHub"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                      </svg>
                    </a>
                    
                    <a 
                      href={person.links.linkedin} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-muted-foreground hover:text-foreground transition-colors"
                      aria-label="LinkedIn"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Join Us */}
      <section className="bg-gradient-to-r from-primary/10 to-primary/5 py-16">
        <div className="container mx-auto px-6 text-center">
          <Target className="h-12 w-12 mx-auto text-primary mb-6" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Join Our Mission</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Help us build better tools for product teams everywhere.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact">
              <Button size="lg" className="gap-2">
                Get In Touch
              </Button>
            </Link>
            <a href="mailto:tijanibwebdev@gmail.com">
              <Button variant="outline" size="lg" className="gap-2">
                Email Us
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
   </PageWrapper>
  )
}