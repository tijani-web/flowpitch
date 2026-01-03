// components/features/StageColumn.tsx
'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import FeatureCard from './FeatureCard'

interface StageColumnProps {
  stage: any
  features: any[]
  completedCount: number
  totalCount: number
  completionPercentage: number
  stageIcon: React.ReactNode
  isDragOver: boolean
  canUserDragFeatures: boolean
  onDragStart: (feature: any) => void
  onDragOver: () => void
  onDragLeave: () => void
  onDrop: () => void
  user: any
  isAuthenticated: boolean
  token: string | null
  showSuccess: (message: string) => void
  onProjectUpdate: (project: any) => void
}

export default function StageColumn({
  stage,
  features,
  completedCount,
  totalCount,
  completionPercentage,
  stageIcon,
  isDragOver,
  canUserDragFeatures,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  user,
  isAuthenticated,
  token,
  showSuccess,
  onProjectUpdate
}: StageColumnProps) {
  return (
    <Card 
      className={`border-l-4 transition-all duration-200 ${
        isDragOver ? 'ring-2 ring-primary ring-opacity-50 scale-[1.02]' : ''
      }`}
      style={{ borderLeftColor: stage.color.replace('bg-', '') }}
      onDragOver={(e) => { e.preventDefault(); onDragOver() }}
      onDragLeave={onDragLeave}
      onDrop={(e) => { e.preventDefault(); onDrop() }}
    >
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-lg ${stage.color}`}>
              {stageIcon}
            </div>
            <div>
              <CardTitle className="text-lg sm:text-xl">{stage.title}</CardTitle>
              <CardDescription className="text-sm">
                {totalCount} features • {completedCount} completed
              </CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="text-sm">{completionPercentage}%</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {features.map((feature) => (
            <FeatureCard
              key={feature.id}
              feature={feature}
              stage={stage}
              canUserDragFeatures={canUserDragFeatures}
              onDragStart={() => onDragStart(feature)}
              user={user}
              isAuthenticated={isAuthenticated}
              token={token}
              showSuccess={showSuccess}
              onProjectUpdate={onProjectUpdate}
              avatarUrl={user?.avatarUrl ?? null}
            />
          ))}
          
          {features.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No features in this stage yet</p>
              {canUserDragFeatures && <p className="text-sm mt-2">Drag features here to move them</p>}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}