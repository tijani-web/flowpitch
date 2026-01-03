// components/features/RoadmapTab.tsx - FIXED BACKLOG DRAG
'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ListTodo, Target, PlayCircle, CheckCircle2, Rocket } from 'lucide-react'
import StageColumn from './StageColumn'
import { api } from '@/lib/api'

interface RoadmapTabProps {
  project: any
  user: any
  isAuthenticated: boolean
  token: string | null
  canUserDragFeatures: () => boolean
  showSuccess: (message: string) => void
  onProjectUpdate: (project: any) => void
}

export default function RoadmapTab({
  project,
  user,
  isAuthenticated,
  token,
  canUserDragFeatures,
  showSuccess,
  onProjectUpdate
}: RoadmapTabProps) {
  const [dragItem, setDragItem] = useState<any>(null)
  const [dragOverStage, setDragOverStage] = useState<string | null>(null)

  const getStageIcon = (stageTitle: string) => {
    switch (stageTitle.toLowerCase()) {
      case 'backlog': return <ListTodo className="w-4 h-4" />
      case 'planned': return <Target className="w-4 h-4" />
      case 'in progress': return <PlayCircle className="w-4 h-4" />
      case 'completed': return <CheckCircle2 className="w-4 h-4" />
      default: return <Rocket className="w-4 h-4" />
    }
  }

  const handleDragStart = (feature: any, stageId: string) => {
    if (!canUserDragFeatures()) return
    setDragItem({ type: 'feature', feature, sourceStageId: stageId })
  }

  const handleDragOver = (stageId: string) => {
    if (dragItem) setDragOverStage(stageId)
  }

  const handleDragLeave = () => setDragOverStage(null)


const handleDrop = async (targetStageId: string) => {
  if (!dragItem || !canUserDragFeatures() || !token) return

  try {
    const targetStage = project.stages.find((s: any) => s.id === targetStageId)
    if (!targetStage) {
      throw new Error('Target stage not found')
    }
    
    const isCompletedStage = targetStage?.title?.toLowerCase() === 'completed'
    const isBacklogStage = targetStage?.title?.toLowerCase() === 'backlog'
    const isInProgressStage = targetStage?.title?.toLowerCase() === 'in progress'
    
    let newStatus = dragItem.feature.status
    let newProgress = dragItem.feature.progress
    
    if (isCompletedStage) {
      newStatus = 'completed'
      newProgress = 100
    } else if (isBacklogStage) {
      newStatus = 'open'
      newProgress = 0
    } else if (isInProgressStage) {
      newStatus = 'in_progress'
      newProgress = Math.max(dragItem.feature.progress || 0, 50)
    } else {
      newStatus = 'under_review'
      newProgress = dragItem.feature.progress || 25
    }

    const updateData: any = { 
      stage_id: targetStageId
    }
    
    if (newStatus !== dragItem.feature.status) {
      updateData.status = newStatus
    }
    
    if (newProgress !== dragItem.feature.progress) {
      updateData.progress = newProgress
    }

    const updatedFeature = {
      ...dragItem.feature,
      stage: { 
        id: targetStageId, 
        title: targetStage.title, 
        color: targetStage.color 
      },
      status: newStatus,
      progress: newProgress
    }

    // Update project state immediately
    const updatedProject = {
      ...project,
      stages: project.stages.map((stage: any) => ({
        ...stage,
        features: stage.id === dragItem.sourceStageId 
          ? stage.features.filter((f: any) => f.id !== dragItem.feature.id)
          : stage.id === targetStageId
          ? [updatedFeature, ...stage.features] 
          : stage.features
      }))
    }

    onProjectUpdate(updatedProject)

    await api.features.update(token, dragItem.feature.id, updateData)
    
    showSuccess(`Feature moved to ${targetStage?.title}!`)
  } catch (error: any) {
    console.error('Failed to move feature:', error)
    showSuccess(`Failed to move feature: ${error.message}`)
    // Revert on error
    if (token) {
      try {
        const response = await api.projects.getProject(project.id, token)
        if (response.success) onProjectUpdate(response.data)
      } catch (revertError) {
        console.error('Failed to revert:', revertError)
      }
    }
  } finally {
    setDragItem(null)
    setDragOverStage(null)
  }
}

  return (
    <div className="space-y-6">
      {project?.stages?.length > 0 ? (
        project.stages.map((stage: any) => {
          const stageFeatures = stage.features || []
          const completedCount = stageFeatures.filter((f: any) => f.status === 'completed').length
          const totalCount = stageFeatures.length
          const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0
          
          return (
            <StageColumn
              key={stage.id}
              stage={stage}
              features={stageFeatures}
              completedCount={completedCount}
              totalCount={totalCount}
              completionPercentage={completionPercentage}
              stageIcon={getStageIcon(stage.title)}
              isDragOver={dragOverStage === stage.id}
              canUserDragFeatures={canUserDragFeatures()}
              onDragStart={(feature) => handleDragStart(feature, stage.id)}
              onDragOver={() => handleDragOver(stage.id)}
              onDragLeave={handleDragLeave}
              onDrop={() => handleDrop(stage.id)}
              user={user}
              isAuthenticated={isAuthenticated}
              token={token}
              showSuccess={showSuccess}
              onProjectUpdate={onProjectUpdate}
            />
          )
        })
      ) : (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground">No stages found for this project.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}