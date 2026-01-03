// components/features/FeatureCard.tsx - ULTRA RESPONSIVE VERSION
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Progress } from '@/components/ui/progress'
import { Textarea } from '@/components/ui/textarea'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { GripVertical, MoreHorizontal, Edit, Trash2, MessageSquare, Send } from 'lucide-react'
import VoteDisplay from './VoteDisplay'
import CommentSection from './CommentSection'
import { api } from '@/lib/api'

interface FeatureCardProps {
  feature: any
  stage: any
  canUserDragFeatures: boolean
  onDragStart: () => void
  user: any
  isAuthenticated: boolean
  token: string | null
  showSuccess: (message: string) => void
  onProjectUpdate: (project: any) => void
  avatarUrl: string | null
}

export default function FeatureCard({
  feature,
  stage,
  canUserDragFeatures,
  onDragStart,
  user,
  isAuthenticated,
  token,
  showSuccess,
  onProjectUpdate
}: FeatureCardProps) {
  const [commentingFeature, setCommentingFeature] = useState<string | null>(null)
  const [newComment, setNewComment] = useState('')
  const [editingFeature, setEditingFeature] = useState<any>(null)

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200'
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low': return 'bg-green-100 text-green-800 border-green-200'
      default: return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const handleAddComment = async (featureId: string) => {
    if (!isAuthenticated || !token || !newComment.trim() || !user) return

    const tempCommentId = `temp-${Date.now()}`
    const newCommentData = {
      id: tempCommentId,
      content: newComment,
      createdAt: new Date().toISOString(),
      author: {
        id: user.id,
        name: user.name || 'User',
        avatar_url: user.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'User')}&background=random`
      },
      replies: [],
      userCanEdit: true
    }

    // 🟢 FIX: Ensure comments array exists
    const currentComments = feature.comments || []

    // Update BOTH features array and stages
    onProjectUpdate((prev: any) => {
      if (!prev) return prev
      
      const updateFeature = (f: any) => 
        f.id === featureId 
          ? { 
              ...f,
              comments: [newCommentData, ...currentComments] // Use currentComments
            }
          : f

      return {
        ...prev,
        features: prev.features?.map(updateFeature) || [],
        stages: prev.stages.map((stage: any) => ({
          ...stage,
          features: stage.features.map(updateFeature)
        }))
      }
    })

    setNewComment('')
    setCommentingFeature(null)

    try {
      const response = await api.comments.addComment(token, featureId, { content: newComment })
      if (response.success) {
        // Update with real comment data from API
        onProjectUpdate((prev: any) => {
          if (!prev) return prev
          
          const updateFeatureWithRealComment = (f: any) =>
            f.id === featureId
              ? { 
                  ...f, 
                  comments: f.comments.map((c: any) => 
                    c.id === tempCommentId 
                      ? { ...response.data, userCanEdit: true }
                      : c
                  )
                }
              : f

          return {
            ...prev,
            features: prev.features?.map(updateFeatureWithRealComment) || [],
            stages: prev.stages.map((stage: any) => ({
              ...stage,
              features: stage.features.map(updateFeatureWithRealComment)
            }))
          }
        })
      }
    } catch (error) {
      console.error('Failed to add comment:', error)
      // Revert on error
      onProjectUpdate((prev: any) => {
        if (!prev) return prev
        
        const revertFeature = (f: any) =>
          f.id === featureId
            ? { 
                ...f, 
                comments: f.comments.filter((c: any) => c.id !== tempCommentId)
              }
            : f

        return {
          ...prev,
          features: prev.features?.map(revertFeature) || [],
          stages: prev.stages.map((stage: any) => ({
            ...stage,
            features: stage.features.map(revertFeature)
          }))
        }
      })
    }
  }

  const handleEditFeature = async (featureId: string, updates: any) => {
    if (!isAuthenticated || !token) return
    
    // Update UI immediately
    onProjectUpdate((prev: any) => {
      if (!prev) return prev
      
      const updateFeature = (f: any) => 
        f.id === featureId ? { ...f, ...updates } : f

      return {
        ...prev,
        features: prev.features?.map(updateFeature) || [],
        stages: prev.stages.map((stage: any) => ({
          ...stage,
          features: stage.features.map(updateFeature)
        }))
      }
    })
    
    setEditingFeature(null)

    try {
      await api.features.update(token, featureId, updates)
      showSuccess('Feature updated successfully!')
    } catch (error) {
      console.error('Failed to update feature:', error)
      // Reload on error
      const response = await api.projects.getProject(feature.project_id || stage.project_id, token)
      if (response.success) onProjectUpdate(response.data)
    }
  }

  const handleDeleteFeature = async (e: React.MouseEvent, featureId: string) => {
    e.preventDefault()
    e.stopPropagation()
    
    if (!isAuthenticated || !token || !confirm('Are you sure you want to delete this feature?')) return
    
    // Remove from UI immediately
    onProjectUpdate((prev: any) => {
      if (!prev) return prev
      
      return {
        ...prev,
        features: prev.features?.filter((f: any) => f.id !== featureId) || [],
        stages: prev.stages.map((stage: any) => ({
          ...stage,
          features: stage.features.filter((f: any) => f.id !== featureId)
        }))
      }
    })

    try {
      await api.features.delete(token, featureId)
      showSuccess('Feature deleted successfully!')
    } catch (error) {
      console.error('Failed to delete feature:', error)
      // Reload project on error
      const response = await api.projects.getProject(feature.project_id || stage.project_id, token)
      if (response.success) onProjectUpdate(response.data)
    }
  }

  return (
    <>
      <div 
        className={`flex items-start p-2 xs:p-3 sm:p-4 border rounded-lg hover:border-primary/50 transition-all duration-200 group`}
        draggable={canUserDragFeatures}
        onDragStart={onDragStart}
        data-feature-id={feature.id}
      >
        {canUserDragFeatures && (
          <div className="mr-1.5 xs:mr-2 sm:mr-3 mt-0.5 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
            <GripVertical className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 text-muted-foreground" />
          </div>
        )}
        
        <div className="space-y-1.5 xs:space-y-2 sm:space-y-3 flex-1 min-w-0">
          {/* Header - Ultra small screen optimized */}
          <div className="flex flex-col xs:flex-row xs:items-start justify-between gap-1.5 xs:gap-2 sm:gap-0">
            <div className="min-w-0 flex-1">
              <h4 className="font-semibold text-xs xs:text-sm sm:text-base break-words line-clamp-1 xs:line-clamp-2 sm:line-clamp-none">
                {feature.title}
              </h4>
              <p className="text-[11px] xs:text-xs sm:text-sm text-muted-foreground mt-0.5 xs:mt-1 break-words line-clamp-2 xs:line-clamp-3 sm:line-clamp-none">
                {feature.description}
              </p>
            </div>
            <div className="flex items-center justify-between xs:justify-end space-x-1.5 xs:space-x-2 sm:space-x-2 sm:ml-4 flex-shrink-0">
              <Badge variant="outline" className={`${getPriorityColor(feature.priority)} text-[10px] xs:text-xs px-1 xs:px-1.5 sm:px-2 py-0.5`}>
                {feature.priority === 'high' ? 'High' : feature.priority === 'medium' ? 'Med' : 'Low'}
              </Badge>
              <Badge variant="secondary" className="text-[10px] xs:text-xs px-1 xs:px-1.5 sm:px-2 py-0.5 capitalize">
                {feature.status.replace('_', ' ').slice(0, 3)}
              </Badge>
              {feature.userCanEdit && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      type="button"
                      variant="ghost" 
                      size="sm" 
                      className="h-6 w-6 xs:h-7 xs:w-7 sm:h-8 sm:w-8 p-0"
                    >
                      <MoreHorizontal className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="text-xs xs:text-sm min-w-[120px]">
                    <DropdownMenuItem 
                      onClick={(e) => {
                        e.preventDefault()
                        setEditingFeature(feature)
                      }}
                      className="text-[11px] xs:text-xs sm:text-sm"
                    >
                      <Edit className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 mr-1.5 xs:mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      onClick={(e) => handleDeleteFeature(e, feature.id)} 
                      className="text-destructive text-[11px] xs:text-xs sm:text-sm"
                    >
                      <Trash2 className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 mr-1.5 xs:mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
          
          {/* Author & Date - Ultra small screen optimized */}
          <div className="flex items-center flex-wrap gap-x-1.5 xs:gap-x-2 gap-y-0.5 text-[10px] xs:text-xs sm:text-sm text-muted-foreground">
            <div className="flex items-center space-x-1">
              <Avatar className="w-3.5 h-3.5 xs:w-4 xs:h-4 sm:w-5 sm:h-5">
                <AvatarImage src={feature.author.avatar_url} />
                <AvatarFallback className="text-[9px] xs:text-[10px] sm:text-xs">
                  {feature.author.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <span className="truncate max-w-[60px] xs:max-w-[80px] sm:max-w-none">
                {feature.author.name}
              </span>
            </div>
            <span className="hidden xs:inline">•</span>
            <span className="text-[10px] xs:text-xs">
              {new Date(feature.createdAt).toLocaleDateString(undefined, { 
                month: 'short', 
                day: 'numeric'
              })}
            </span>
          </div>

          {/* Progress Bar - Ultra small screen optimized */}
          {feature.progress > 0 && (
            <div className="space-y-0.5 xs:space-y-1 max-w-md">
              <div className="flex justify-between text-[10px] xs:text-xs">
                <span>Progress</span>
                <span>{feature.progress}%</span>
              </div>
              <Progress value={feature.progress} className="h-1 xs:h-1.5 sm:h-2" />
            </div>
          )}

          {/* Votes & Comments - Ultra small screen optimized */}
          <div className="flex items-center space-x-2 xs:space-x-3 sm:space-x-4 pt-0.5 xs:pt-1 sm:pt-2">
            <VoteDisplay 
              feature={feature} 
              user={user}
              isAuthenticated={isAuthenticated}
              token={token}
              onProjectUpdate={onProjectUpdate}
              showSuccess={showSuccess}
            />

            <Button 
              type="button"
              variant="ghost" 
              size="sm" 
              className="h-6 xs:h-7 sm:h-8 px-1 xs:px-1.5 sm:px-2 text-[10px] xs:text-xs sm:text-sm min-w-[50px] xs:min-w-[60px] sm:min-w-[70px]"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setCommentingFeature(commentingFeature === feature.id ? null : feature.id)
              }}
            >
              <MessageSquare className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4" />
              <span className="ml-0.5 xs:ml-1">{feature.comments.length}</span>
            </Button>
          </div>

          {/* Comment Input - Ultra small screen optimized */}
          {commentingFeature === feature.id && (
            <div className="mt-2 xs:mt-3 sm:mt-4 space-y-1.5 xs:space-y-2 sm:space-y-3">
              <div className="flex gap-1.5 xs:gap-2 sm:gap-3">
                <Avatar className="w-5 h-5 xs:w-6 xs:h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex-shrink-0">
                  <AvatarFallback className="text-xs">{user?.name?.charAt(0) || 'U'}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      handleAddComment(feature.id)
                    }}
                  >
                    <Textarea
                      placeholder="Add a comment..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      className="min-h-[40px] xs:min-h-[50px] sm:min-h-[60px] text-xs sm:text-sm"
                    />
                    <div className="flex flex-col xs:flex-row xs:justify-between xs:items-center mt-1 xs:mt-1.5 sm:mt-2 gap-1.5 xs:gap-2">
                      <div className="text-[10px] xs:text-xs sm:text-sm text-muted-foreground">
                        {isAuthenticated ? 'Share your thoughts' : 'Sign in to comment'}
                      </div>
                      <div className="flex gap-1 xs:gap-1.5 sm:gap-2 self-end xs:self-auto">
                        <Button 
                          type="button"
                          variant="outline" 
                          size="sm" 
                          className="h-6 xs:h-7 sm:h-8 px-1.5 xs:px-2 sm:px-3 text-[10px] xs:text-xs sm:text-sm"
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            setCommentingFeature(null)
                          }}
                        >
                          Cancel
                        </Button>
                        <Button 
                          type="submit"
                          disabled={!newComment.trim() || !isAuthenticated} 
                          size="sm"
                          className="h-6 xs:h-7 sm:h-8 px-1.5 xs:px-2 sm:px-3 text-[10px] xs:text-xs sm:text-sm"
                        >
                          <Send className="w-3 h-3 xs:w-3.5 xs:h-3.5 sm:w-4 sm:h-4 mr-1 xs:mr-1.5 sm:mr-2" />
                          Comment
                        </Button>
                      </div>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Comment Section - Ultra small screen optimized */}
          {feature.comments.length > 0 && (
            <div className="mt-2 xs:mt-3 sm:mt-4">
              <CommentSection 
                feature={feature}
                user={user}
                isAuthenticated={isAuthenticated}
                token={token}
                onProjectUpdate={onProjectUpdate}
                showSuccess={showSuccess}
              />
            </div>
          )}
        </div>
      </div>

      {/* Edit Feature Dialog - Ultra small screen optimized */}
      <Dialog open={!!editingFeature} onOpenChange={() => setEditingFeature(null)}>
        <DialogContent className="max-w-[90vw] xs:max-w-[95vw] sm:max-w-md mx-1 xs:mx-2 sm:mx-auto p-3 xs:p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-sm xs:text-base sm:text-lg md:text-xl">Edit Feature</DialogTitle>
          </DialogHeader>
          {editingFeature && (
            <div className="space-y-2 xs:space-y-3 sm:space-y-4">
              <Input
                placeholder="Feature title"
                value={editingFeature.title}
                onChange={(e) => setEditingFeature((prev: any) => prev ? { ...prev, title: e.target.value } : null)}
                className="text-xs xs:text-sm sm:text-base h-8 xs:h-9 sm:h-10"
              />
              <Textarea
                placeholder="Feature description"
                value={editingFeature.description}
                onChange={(e) => setEditingFeature((prev: any) => prev ? { ...prev, description: e.target.value } : null)}
                rows={2}
                className="text-xs xs:text-sm sm:text-base min-h-[60px] xs:min-h-[80px] sm:min-h-[100px]"
              />
              <div className="flex gap-1.5 xs:gap-2">
                <Button 
                  type="button"
                  variant="outline" 
                  onClick={() => setEditingFeature(null)} 
                  className="flex-1 text-xs xs:text-sm sm:text-base h-8 xs:h-9 sm:h-10"
                >
                  Cancel
                </Button>
                <Button 
                  type="button"
                  onClick={() => handleEditFeature(editingFeature.id, {
                    title: editingFeature.title,
                    description: editingFeature.description
                  })} 
                  className="flex-1 text-xs xs:text-sm sm:text-base h-8 xs:h-9 sm:h-10"
                >
                  Save
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}