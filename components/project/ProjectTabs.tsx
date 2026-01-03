// components/project/ProjectTabs.tsx
'use client'

import { Button } from '@/components/ui/button'
import { GitBranch, TrendingUp, MessageSquare } from 'lucide-react'
import RoadmapTab from '@/components/features/RoadmapTab'
import FeaturesTab from '@/components/features/FeaturesTab'
import DiscussionTab from '@/components/discussions/DiscussionTab'

interface ProjectTabsProps {
  activeTab: string
  onTabChange: (tab: string) => void
  project: any
  user: any
  isAuthenticated: boolean
  token: string | null
  canUserDragFeatures: () => boolean
  showSuccess: (message: string) => void
  onProjectUpdate: (project: any) => void
}

export default function ProjectTabs({
  activeTab,
  onTabChange,
  project,
  user,
  isAuthenticated,
  token,
  canUserDragFeatures,
  showSuccess,
  onProjectUpdate
}: ProjectTabsProps) {
  const tabs = [
    { id: 'roadmap', label: 'Roadmap', icon: GitBranch, shortLabel: 'Map' },
    { id: 'features', label: 'Features', icon: TrendingUp, shortLabel: 'Feats' },
    { id: 'discussion', label: 'Discussion', icon: MessageSquare, shortLabel: 'Talk' }
  ]

  return (
    <>
      {/* Navigation Tabs - Ultra small screen optimized */}
      <div className="flex space-x-0.5 xs:space-x-1 border-b mb-4 xs:mb-5 sm:mb-6 overflow-x-auto py-1">
        {tabs.map(tab => (
          <Button
            key={tab.id}
            variant={activeTab === tab.id ? "secondary" : "ghost"}
            onClick={() => onTabChange(tab.id)}
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary transition-all duration-200 whitespace-nowrap text-xs xs:text-sm sm:text-base px-2 xs:px-3 sm:px-4 py-1.5 xs:py-2 h-auto min-w-[60px] xs:min-w-[80px] sm:min-w-[100px]"
          >
            <tab.icon className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 mr-1 xs:mr-1.5 sm:mr-2 flex-shrink-0" />
            <span className="hidden xs:inline">{tab.label}</span>
            <span className="xs:hidden">{tab.shortLabel}</span>
          </Button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'roadmap' && (
        <RoadmapTab
          project={project}
          user={user}
          isAuthenticated={isAuthenticated}
          token={token}
          canUserDragFeatures={canUserDragFeatures}
          showSuccess={showSuccess}
          onProjectUpdate={onProjectUpdate}
        />
      )}

      {activeTab === 'features' && (
        <FeaturesTab
          project={project}
          user={user}
          isAuthenticated={isAuthenticated}
          token={token}
          showSuccess={showSuccess}
          onProjectUpdate={onProjectUpdate}
        />
      )}

      {activeTab === 'discussion' && (
        <DiscussionTab
          project={project}
          user={user}
          isAuthenticated={isAuthenticated}
          token={token}
          showSuccess={showSuccess}
        />
      )}
    </>
  )
}