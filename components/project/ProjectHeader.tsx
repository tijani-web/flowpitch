// components/project/ProjectHeader.tsx - FIXED PROGRESS CALCULATION
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Heart, Sparkles, CheckCircle2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { api } from '@/lib/api'

interface ProjectHeaderProps {
  project: any
  isAuthenticated: boolean
  user: any
  isFollowing: boolean
  onFollow: () => void
  onFeatureCreate: (feature: any) => void
  progress: number
  completedFeatures: number
  totalFeatures: number
  showSuccess: (message: string) => void
  token: string | null
  avatar_url: string | null
}

export default function ProjectHeader({ 
  project, 
  isAuthenticated, 
  user, 
  isFollowing, 
  onFollow, 
  onFeatureCreate,
  progress,
  completedFeatures,
  totalFeatures,
  showSuccess,
  token
}: ProjectHeaderProps) {
  const [suggestFeatureOpen, setSuggestFeatureOpen] = useState(false)
  const [newFeature, setNewFeature] = useState({ title: '', description: '', tags: [] as string[] })
  const [loading, setLoading] = useState(false)

  // Calculate ALL features from both stages and root features array
  const calculateAllFeatures = () => {
    const stageFeatures = project?.stages?.flatMap((stage: any) => stage.features || []) || []
    const rootFeatures = project?.features || []
    
    // Combine and deduplicate
    const allFeaturesMap = new Map()
    
    stageFeatures.forEach((f: any) => {
      if (f?.id) allFeaturesMap.set(f.id, f)
    })
    
    rootFeatures.forEach((f: any) => {
      if (f?.id && !allFeaturesMap.has(f.id)) {
        allFeaturesMap.set(f.id, f)
      }
    })
    
    return Array.from(allFeaturesMap.values())
  }

  // Calculate completed features properly
  const calculateCompletedFeatures = () => {
    const allFeatures = calculateAllFeatures()
    return allFeatures.filter((f: any) => 
      f?.status === 'completed'
    ).length
  }

  // Calculate total features properly
  const calculateTotalFeatures = () => {
    return calculateAllFeatures().length
  }

  // Calculate actual progress percentage
  const calculateActualProgress = () => {
    const total = calculateTotalFeatures()
    const completed = calculateCompletedFeatures()
    return total > 0 ? Math.round((completed / total) * 100) : 0
  }

  // Use the calculated values instead of props
  const actualCompletedFeatures = calculateCompletedFeatures()
  const actualTotalFeatures = calculateTotalFeatures()
  const actualProgress = calculateActualProgress()

  const handleSuggestFeature = async () => {
    if (!isAuthenticated || !token || !newFeature.title.trim()) {
      showSuccess('Please sign in and provide a feature title')
      return
    }

    setLoading(true)
    try {
      const featureData = {
        title: newFeature.title,
        description: newFeature.description,
        tags: newFeature.tags,
        priority: 'medium',
        progress: 0,
      }

      const response = await api.features.create(token, project.id, featureData)

      if (response.success) {
        const newFeatureData = {
          ...response.data,
          comments: [],
          votes: [],
          userVote: 0,
          userCanEdit: true,
          stage: project?.stages?.find((stage: any) => stage.title === 'Backlog') || null
        }

        onFeatureCreate(newFeatureData)
        setNewFeature({ title: '', description: '', tags: [] })
        setSuggestFeatureOpen(false)
        showSuccess('Feature added to Backlog! 🎉')
      } else {
        showSuccess('Failed to create feature')
      }
    } catch (error: any) {
      console.error('Failed to suggest feature:', error)
      showSuccess(error.message || 'Failed to create feature')
    } finally {
      setLoading(false)
    }
  }

  const getOwnerAvatarUrl = () => {
    return project?.owner?.avatar_url || 
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(project?.owner?.name || 'User')}&backgroundColor=0D8ABC`
  }

  return (
    <>
      {/* Navigation - RESPONSIVE */}
      <nav className="w-full px-3 sm:px-4 md:px-6 py-3 sm:py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/explore" className="flex items-center space-x-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span className="text-xs sm:text-sm md:text-base">Back to Explore</span>
          </Link>
          
          <div className="flex items-center space-x-2 sm:space-x-3 md:space-x-4">
            {isAuthenticated ? (
              <>
                <span className="text-xs sm:text-sm text-foreground/80 hidden xs:inline">
                  Hi, {user?.name?.split(' ')[0]}!
                </span>
                <Link href="/dashboard">
                  <Button className="bg-primary hover:bg-primary/90 transition-all duration-200 text-xs sm:text-sm px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 h-auto">
                    Dashboard
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className="text-xs sm:text-sm font-medium text-foreground/80 hover:text-foreground transition-colors px-2">
                  Sign In
                </Link>
                <Link href="/register">
                  <Button className="bg-primary hover:bg-primary/90 transition-all duration-200 text-xs sm:text-sm px-2.5 sm:px-3 md:px-4 py-1.5 sm:py-2 h-auto">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Project Header - RESPONSIVE */}
      <section className="w-full px-3 sm:px-4 md:px-6 py-4 sm:py-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-card border rounded-xl sm:rounded-2xl p-4 sm:p-6 md:p-8 shadow-lg">
            <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 lg:gap-8 items-start lg:items-center">
              {/* Project Logo & Basic Info - FIXED: Always left-aligned */}
              <div className="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 w-full lg:w-auto">
                <div className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 bg-gradient-to-br from-primary to-primary/70 rounded-xl sm:rounded-2xl flex items-center justify-center text-2xl sm:text-3xl overflow-hidden flex-shrink-0">
                  {project?.logo_url ? (
                    <img src={project.logo_url} alt={project.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white">🚀</span>
                  )}
                </div>
                <div className="space-y-2 sm:space-y-3 min-w-0 flex-1"> {/* Removed text-center classes */}
                  <div className="space-y-1.5 sm:space-y-2">
                    <h1 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold break-words leading-tight">
                      {project?.title}
                    </h1>
                    <p className="text-sm sm:text-base md:text-lg lg:text-xl text-muted-foreground break-words max-w-3xl leading-relaxed line-clamp-3 sm:line-clamp-none">
                      {project?.description}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 md:gap-4">
                    <div className="flex items-center space-x-2">
                      <Avatar className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 border-2 border-primary/20">
                        <AvatarImage src={getOwnerAvatarUrl()} />
                        <AvatarFallback className="bg-primary/10 text-primary text-xs sm:text-sm font-semibold">
                          {project?.owner?.name?.charAt(0) || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium text-xs sm:text-sm">by {project?.owner?.name || 'Unknown'}</div>
                        <div className="text-xs text-muted-foreground">
                          Launched {project?.createdAt ? new Date(project.createdAt).toLocaleDateString() : 'Unknown date'}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                      <Badge variant="secondary" className="text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1">
                        {project?.category}
                      </Badge>
                      <Badge variant="outline" className="text-xs sm:text-sm px-2 sm:px-3 py-0.5 sm:py-1 capitalize">
                        {project?.visibility}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats & Actions */}
              <div className="lg:ml-auto space-y-3 sm:space-y-4 w-full lg:w-auto">
                {/* Stats Grid - RESPONSIVE */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 md:gap-4 text-center bg-muted/50 rounded-xl sm:rounded-2xl p-3 sm:p-4">
                  <div className="space-y-0.5 sm:space-y-1">
                    <div className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-foreground">
                      {project?._count?.followers || 0}
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground font-medium">Followers</div>
                  </div>
                  <div className="space-y-0.5 sm:space-y-1">
                    <div className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-foreground">
                      {(() => {
                        const stageFeatures = project?.stages?.flatMap((stage: any) => stage.features || []) || []
                        const rootFeatures = project?.features || []
                        const allFeatures = [...stageFeatures, ...rootFeatures]
                        
                        return allFeatures.reduce((sum: number, feature: any) => {
                          return sum + (Number(feature.vote_count) || 0)
                        }, 0)
                      })()}
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground font-medium">Votes</div>
                  </div>
                  <div className="space-y-0.5 sm:space-y-1">
                    <div className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-foreground">
                      {actualTotalFeatures}
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground font-medium">Features</div>
                  </div>
                  <div className="space-y-0.5 sm:space-y-1">
                    <div className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-foreground">
                      {actualProgress}%
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground font-medium">Complete</div>
                  </div>
                </div>
                
                {/* Action Buttons - RESPONSIVE */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <Button 
                    variant={isFollowing ? "default" : "outline"}
                    onClick={onFollow}
                    disabled={!isAuthenticated}
                    className="flex-1 sm:flex-none transition-all duration-200 text-xs sm:text-sm h-9 sm:h-10 md:h-12 px-3 sm:px-4"
                    size="sm"
                  >
                    <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 mr-1.5 sm:mr-2 ${isFollowing ? 'fill-current' : ''}`} />
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                  
                  <Dialog open={suggestFeatureOpen} onOpenChange={setSuggestFeatureOpen}>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        disabled={!isAuthenticated} 
                        className="transition-all duration-200 text-xs sm:text-sm flex-1 sm:flex-none h-9 sm:h-10 md:h-12 px-3 sm:px-4"
                        size="sm"
                      >
                        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 md:w-5 md:h-5 mr-1.5 sm:mr-2" />
                        Suggest Feature
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md mx-2 sm:mx-auto">
                      <DialogHeader>
                        <DialogTitle className="text-lg sm:text-xl">Suggest a New Feature</DialogTitle>
                        <DialogDescription className="text-sm sm:text-base">
                          Share your idea for a new feature. It will be added to the backlog for voting.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-3 sm:space-y-4">
                        <Input
                          placeholder="Feature title *"
                          value={newFeature.title}
                          onChange={(e) => setNewFeature(prev => ({...prev, title: e.target.value}))}
                          className="text-sm sm:text-base"
                        />
                        <Textarea
                          placeholder="Describe your feature idea..."
                          value={newFeature.description}
                          onChange={(e) => setNewFeature(prev => ({...prev, description: e.target.value}))}
                          rows={3}
                          className="text-sm sm:text-base min-h-[100px]"
                        />
                        <Button 
                          onClick={handleSuggestFeature} 
                          className="w-full text-sm sm:text-base h-10 sm:h-11" 
                          disabled={!newFeature.title.trim() || loading}
                        >
                          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2" />
                          {loading ? 'Creating...' : 'Submit Feature'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            </div>

            {/* Progress Bar - RESPONSIVE */}
            <div className="mt-6 sm:mt-8 space-y-2 sm:space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-xs sm:text-sm font-medium text-foreground">Overall Progress</span>
                <span className="font-bold text-sm sm:text-base md:text-lg">{actualProgress}% Complete</span>
              </div>
              <Progress value={actualProgress} className="h-2 sm:h-3 bg-muted" />
              <div className="flex justify-between text-xs sm:text-sm text-muted-foreground">
                <span>{actualCompletedFeatures} of {actualTotalFeatures} features completed</span>
                <span>{actualTotalFeatures - actualCompletedFeatures} remaining</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}