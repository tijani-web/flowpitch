// components/features/FeaturesTab.tsx - CLEAN FIXED VERSION
'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import FeatureCard from './FeatureCard'

interface FeaturesTabProps {
  project: any
  user: any
  isAuthenticated: boolean
  token: string | null
  showSuccess: (message: string) => void
  onProjectUpdate: (project: any) => void
}

export default function FeaturesTab({
  project,
  user,
  isAuthenticated,
  token,
  showSuccess,
  onProjectUpdate
}: FeaturesTabProps) {
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('votes')

  //  Get ALL features from both stages and root features array
  const getAllFeatures = () => {
    const stageFeatures = project.stages?.flatMap((stage: any) => stage.features || []) || []
    const rootFeatures = project.features || []
    
    // Combine and deduplicate
    const allFeaturesMap = new Map()
    
    // Add stage features first
    stageFeatures.forEach((f: any) => {
      if (f?.id) allFeaturesMap.set(f.id, f)
    })
    
    // Add root features (features not in any stage)
    rootFeatures.forEach((f: any) => {
      if (f?.id && !allFeaturesMap.has(f.id)) {
        allFeaturesMap.set(f.id, f)
      }
    })
    
    return Array.from(allFeaturesMap.values())
  }

  const allFeatures = getAllFeatures()

  const filteredFeatures = allFeatures
    .filter((feature: any) => 
      feature.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feature.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feature.tags?.some((tag: string) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a: any, b: any) => {
      switch (sortBy) {
        case 'votes': return b.vote_count - a.vote_count
        case 'newest': return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'comments': return (b.comments?.length || 0) - (a.comments?.length || 0)
        case 'progress': return (b.progress || 0) - (a.progress || 0)
        default: return 0
      }
    })

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
  }

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSortBy(e.target.value)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search features..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <select 
            value={sortBy}
            onChange={handleSortChange}
            className="bg-background border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 min-w-32"
          >
            <option value="votes">Most Voted</option>
            <option value="newest">Newest</option>
            <option value="comments">Most Comments</option>
            <option value="progress">Progress</option>
          </select>
        </div>
      </div>

      <div className="grid gap-4">
        {filteredFeatures.map((feature: any) => (
          <Card key={feature.id} className="hover:shadow-md transition-all duration-200">
            <CardContent className="p-4 sm:p-6">
              <FeatureCard
                feature={feature}
                stage={feature.stage || { id: 'none', title: 'No Stage', color: 'bg-gray-200' }}
                canUserDragFeatures={false}
                onDragStart={() => {}}
                user={user}
                isAuthenticated={isAuthenticated}
                token={token}
                showSuccess={showSuccess}
                onProjectUpdate={onProjectUpdate}
                avatarUrl={user?.avatar_url}
              />
            </CardContent>
          </Card>
        ))}

        {filteredFeatures.length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">No features found matching your search.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}