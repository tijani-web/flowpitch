// app/projects/[id]/page.tsx - CLEAN FIXED VERSION
'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import ProjectHeader from '@/components/project/ProjectHeader'
import ProjectTeam from '@/components/project/ProjectTeam'
import ProjectTabs from '@/components/project/ProjectTabs'
import { CheckCircle2 } from 'lucide-react'

export default function ProjectDetailPage() {
  const params = useParams()
  const projectId = params.id as string
  
  const { user, isAuthenticated, token } = useAuth()
  const [project, setProject] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('roadmap')
  const [isFollowing, setIsFollowing] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const showSuccess = (message: string) => {
    setSuccessMessage(message)
    setTimeout(() => setSuccessMessage(''), 3000)
  }

  // Fix: Sort comments by newest first
  const enhanceFeature = (feature: any, projectData: any, currentUser: any) => {
    const authorWithAvatar = {
      ...feature.author,
      avatar_url:
        feature.author.avatar_url ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(feature.author?.name || 'User')}&backgroundColor=b6e3f4`
    }

    // Sort comments by newest first
    const sortedComments = [...(feature.comments || [])].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

    return {
      ...feature,
      author: authorWithAvatar,
      comments: sortedComments.map((comment: any) => ({
        ...comment,
        author: {
          ...comment.author,
          avatar_url:
            comment.author.avatar_url ||
            `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(comment.author?.name || 'User')}&backgroundColor=ffd5dc`
        },
        userCanEdit:
          comment.author.id === currentUser?.id ||
          projectData.owner.id === currentUser?.id ||
          projectData.members?.some(
            (m: any) =>
              m.user.id === currentUser?.id &&
              ["owner", "admin"].includes(m.role)
          ),
      })),
      userVote:
        (feature.votes || []).find(
          (vote: any) => vote.user_id === currentUser?.id
        )?.value || 0,
      userCanEdit: canUserEditFeature(feature, projectData, currentUser),
    }
  }

  // Fetch project with enhanced avatar handling
  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true)
        const response = await api.projects.getProject(projectId, token || undefined)
        if (response.success) {
          const projectData = response.data
          
          // Enhance owner avatar
          const enhancedOwner = {
            ...projectData.owner,
            avatar_url: projectData.owner.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(projectData.owner?.name || 'User')}&backgroundColor=0D8ABC`
          }

          // Enhance members avatars
          const enhancedMembers = (projectData.members || []).map((member: any) => ({
            ...member,
            user: {
              ...member.user,
              avatar_url: member.user.avatar_url ||  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(member.user?.name || 'User')}&backgroundColor=90EE90`
            }
          }))

          const enhancedRootFeatures = (projectData.features || []).map((feature: any) => 
            enhanceFeature(feature, projectData, user)
          )
          
          const enhancedStages = (projectData.stages || []).map((stage: any) => ({
            ...stage,
            features: (stage.features || []).map((feature: any) => 
              enhanceFeature(feature, projectData, user)
            )
          }))

          setProject({
            ...projectData,
            owner: enhancedOwner,
            members: enhancedMembers,
            features: enhancedRootFeatures,
            stages: enhancedStages
          })
          
          if (token && user) {
            const isUserFollowing = (projectData.followers || []).some((f: any) => f.user_id === user.id)
            setIsFollowing(!!isUserFollowing)
          }
        }
      } catch (error) {
        console.error('Failed to fetch project:', error)
        showSuccess('Failed to load project')
      } finally {
        setLoading(false)
      }
    }

    if (projectId) fetchProject()
  }, [projectId, token, user])

  // Permission helpers
  const canUserEditFeature = (feature: any, project: any, user: any) => {
    if (!user) return false
    return feature.author.id === user.id || 
           project.owner.id === user.id ||
           project.members?.some((m: any) => 
             m.user.id === user.id && ['owner', 'admin', 'member'].includes(m.role)
           )
  }

  const canUserDragFeatures = () => {
    if (!user || !project) return false
    return project.owner.id === user.id ||
           project.members?.some((m: any) => 
             m.user.id === user.id && ['owner', 'admin', 'member'].includes(m.role)
           )
  }

  // Follow handler
  const handleFollow = async () => {
    if (!isAuthenticated || !token) {
      showSuccess('Please sign in to follow projects')
      return
    }

    const currentFollowerCount = project?._count.followers || 0
    setIsFollowing(!isFollowing)
    setProject((prev: any) => prev ? {
      ...prev,
      _count: { ...prev._count, followers: currentFollowerCount + (isFollowing ? -1 : 1) }
    } : null)

    try {
      if (isFollowing) {
        await api.followers.unfollowProject(token, projectId)
        showSuccess('Unfollowed project')
      } else {
        await api.followers.followProject(token, projectId)
        showSuccess('Following project')
      }
    } catch (error) {
      console.error('Failed to follow:', error)
      setIsFollowing(!isFollowing)
      setProject((prev: any) => prev ? {
        ...prev,
        _count: { ...prev._count, followers: currentFollowerCount }
      } : null)
      showSuccess('Failed to update follow status')
    }
  }

  // Feature creation 
  const handleFeatureCreate = (newFeatureData: any) => {
    setProject((prev: any) => {
      if (!prev) return prev
      
      const newFeatureCount = (prev._count.features || 0) + 1
      
      return {
        ...prev,
        _count: { ...prev._count, features: newFeatureCount },
        features: [newFeatureData, ...prev.features],
        stages: prev.stages.map((stage: any) => 
          stage.title === 'Backlog' 
            ? { ...stage, features: [newFeatureData, ...stage.features] }
            : stage
        )
      }
    })
  }

  // Fixed: Handle both function and object updates, sync features between stages and root array
  const handleProjectUpdate = (updatedProjectOrFunction: any) => {
    if (typeof updatedProjectOrFunction === 'function') {
      // If it's a function (setState callback), call it with current state
      setProject((prev: any) => {
        const newProject = updatedProjectOrFunction(prev)
        return processProjectUpdate(newProject, prev)
      })
    } else {
      // If it's an object, process it directly
      const processed = processProjectUpdate(updatedProjectOrFunction, project)
      setProject(processed)
    }
  }

  // Helper to process project updates and keep features in sync
 // In your main page.tsx, in processProjectUpdate function:
const processProjectUpdate = (newProject: any, currentProject: any) => {
  if (!newProject) return currentProject
  
  // Safety check - ensure we're updating the same project
  if (currentProject && newProject.id !== currentProject.id) {
    console.warn('Trying to update wrong project ID')
    return currentProject
  }

  // Get all unique features from both stages and root features array
  const stageFeatures = newProject.stages?.flatMap((stage: any) => stage.features || []) || []
  const rootFeatures = newProject.features || []
  
  // Create a map to deduplicate features by ID
  const allFeaturesMap = new Map()
  
  // ✅ IMPORTANT: Deep copy features to preserve nested data
  stageFeatures.forEach((f: any) => {
    if (f?.id) {
      // Deep copy the feature to preserve votes, comments, etc.
      const deepCopyFeature = {
        ...f,
        votes: [...(f.votes || [])],
        comments: [...(f.comments || [])],
        author: f.author ? { ...f.author } : null
      }
      allFeaturesMap.set(f.id, deepCopyFeature)
    }
  })
  
  rootFeatures.forEach((f: any) => {
    if (f?.id && !allFeaturesMap.has(f.id)) {
      const deepCopyFeature = {
        ...f,
        votes: [...(f.votes || [])],
        comments: [...(f.comments || [])],
        author: f.author ? { ...f.author } : null
      }
      allFeaturesMap.set(f.id, deepCopyFeature)
    }
  })
  
  const allFeatures = Array.from(allFeaturesMap.values())
  
  // Update root features to only include features NOT in any stage
  const updatedRootFeatures = allFeatures.filter(f => {
    const isInStage = stageFeatures.some((sf: any) => sf?.id === f?.id)
    return !isInStage
  })
  
  // Calculate progress based on all features
  const completedFeatures = allFeatures.filter((f: any) => 
    f?.status === 'completed'
  ).length
  
  const totalFeatures = allFeatures.length
  const newProgress = totalFeatures > 0 ? Math.round((completedFeatures / totalFeatures) * 100) : 0
  
  return {
    ...newProject,
    features: updatedRootFeatures,
    progress: newProgress
  }
}

  // Progress calculation
  const totalFeatures = project?.features?.length || 0
  const completedFeatures = project?.features?.filter((f: any) => f.status === 'completed').length || 0
  const progress = project?.progress || (totalFeatures > 0 ? Math.round((completedFeatures / totalFeatures) * 100) : 0)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p>Loading project...</p>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-6xl">😕</div>
          <h2 className="text-2xl font-bold">Project not found</h2>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Success Message */}
      {successMessage && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-in slide-in-from-top duration-300">
            <CheckCircle2 className="w-5 h-5" />
            {successMessage}
          </div>
        </div>
      )}

      <ProjectHeader
        project={project}
        avatar_url={project?.owner?.avatar_url}
        isAuthenticated={isAuthenticated}
        user={user}
        isFollowing={isFollowing}
        onFollow={handleFollow}
        onFeatureCreate={handleFeatureCreate}
        progress={progress}
        completedFeatures={completedFeatures}
        totalFeatures={totalFeatures}
        showSuccess={showSuccess}
        token={token}
      />

      <section className="container mx-auto px-4 sm:px-6 py-6">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          <ProjectTeam
            project={project}
            isAuthenticated={isAuthenticated}
            user={user}
            showSuccess={showSuccess}
            token={token}
          />

          <div className="flex-1 min-w-0">
            <ProjectTabs
              activeTab={activeTab}
              onTabChange={setActiveTab}
              project={project}
              user={user}
              isAuthenticated={isAuthenticated}
              token={token}
              canUserDragFeatures={canUserDragFeatures}
              showSuccess={showSuccess}
              onProjectUpdate={handleProjectUpdate}
            />
          </div>
        </div>
      </section>
    </div>
  )
}