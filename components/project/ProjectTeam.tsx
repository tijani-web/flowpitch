// components/project/ProjectTeam.tsx - MINIMAL FIX
'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Users } from 'lucide-react'
import { InviteMembers } from '@/components/features/InviteMembers'

interface ProjectTeamProps {
  project: any
  isAuthenticated: boolean
  user: any
  showSuccess: (message: string) => void
  token: string | null
  // avatar_url: string | null
}

export default function ProjectTeam({ project, isAuthenticated, user, showSuccess, token, }: ProjectTeamProps) {
  // ✅ FIX: Safe members access
  const isUserOwnerOrAdmin = () => {
    if (!user || !project) return false
    
    // Check if user is project owner
    if (project.owner?.id === user.id) return true
    
    // Check if user is admin member - SAFE ACCESS
    const userMember = project.members?.find((m: any) => m.user?.id === user.id)
    return userMember?.role === 'owner' || userMember?.role === 'admin'
  }

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'owner': return 'default'
      case 'admin': return 'secondary'
      case 'member': return 'outline'
      case 'viewer': return 'outline'
      default: return 'outline'
    }
  }

  if (!isAuthenticated) return null

  return (
    <div className="lg:w-80 flex-shrink-0">
      <Card className="sticky top-6">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center justify-between text-lg">
            <div className="flex items-center space-x-2">
              <Users className="w-5 h-5" />
              <span>Team ({project._count?.members || 0})</span>
            </div>
            <InviteMembers 
              projectId={project.id}
              projectTitle={project.title}
              isUserOwnerOrAdmin={isUserOwnerOrAdmin()}
            />
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 max-h-96 overflow-y-auto">
          {project.members?.map((member: any) => (
            <div key={member.id} className="flex items-center space-x-3">
              <Avatar className="w-10 h-10 border-2 border-primary/20 flex-shrink-0">
                <AvatarImage src={member.user?.avatar_url} />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {member.user?.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="font-medium truncate">{member.user?.name || 'Unknown'}</div>
                <Badge 
                  variant={getRoleBadgeVariant(member.role)} 
                  className="text-xs capitalize mt-1"
                >
                  {member.role}
                </Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}