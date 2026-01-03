// components/features/CommentSection.tsx - FIXED WITH PREVENTDEFAULT
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Edit, Trash2 } from 'lucide-react'
import { api } from '@/lib/api'

interface CommentSectionProps {
  feature: any
  user: any
  isAuthenticated: boolean
  token: string | null
  onProjectUpdate: (project: any) => void
  showSuccess: (message: string) => void
}

export default function CommentSection({ 
  feature, 
  user, 
  isAuthenticated, 
  token, 
  onProjectUpdate, 
  showSuccess 
}: CommentSectionProps) {
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set())
  const [editingComment, setEditingComment] = useState<{ id: string; content: string } | null>(null)

  const isExpanded = expandedComments.has(feature.id)
  const commentsToShow = isExpanded ? feature.comments : feature.comments.slice(0, 3)
  const remainingComments = feature.comments.length - 3

  const toggleComments = (featureId: string) => {
    const newExpanded = new Set(expandedComments)
    newExpanded.has(featureId) ? newExpanded.delete(featureId) : newExpanded.add(featureId)
    setExpandedComments(newExpanded)
  }

  const getEditingCommentContent = () => {
    return editingComment?.content || ''
  }

  const handleEditingCommentChange = (content: string) => {
    if (editingComment) {
      setEditingComment({ ...editingComment, content })
    }
  }

  const handleSaveEdit = () => {
    if (editingComment) {
      handleEditComment(editingComment.id, editingComment.content)
    }
  }

  const handleEditComment = async (commentId: string, content: string) => {
    if (!isAuthenticated || !token) return
    try {
      await api.comments.updateComment(token, commentId, content)
      onProjectUpdate((prev: any) => prev ? {
        ...prev,
        features: prev.features.map((f: any) => ({
          ...f,
          comments: f.comments.map((c: any) => c.id === commentId ? { ...c, content } : c)
        })),
        stages: prev.stages.map((stage: any) => ({
          ...stage,
          features: stage.features.map((f: any) => ({
            ...f,
            comments: f.comments.map((c: any) => c.id === commentId ? { ...c, content } : c)
          }))
        }))
      } : null)
      setEditingComment(null)
      showSuccess('Comment updated successfully!')
    } catch (error) {
      console.error('Failed to update comment:', error)
    }
  }

  const handleDeleteComment = async (e: React.MouseEvent, commentId: string) => {
    e.preventDefault() // 🟢 FIX: Prevent default
    e.stopPropagation() // 🟢 FIX: Stop event bubbling
    
    if (!isAuthenticated || !token || !confirm('Are you sure you want to delete this comment?')) return
    try {
      await api.comments.deleteComment(token, commentId)
      onProjectUpdate((prev: any) => prev ? {
        ...prev,
        features: prev.features.map((f: any) => ({
          ...f,
          comments: f.comments.filter((c: any) => c.id !== commentId)
        })),
        stages: prev.stages.map((stage: any) => ({
          ...stage,
          features: stage.features.map((f: any) => ({
            ...f,
            comments: f.comments.filter((c: any) => c.id !== commentId)
          }))
        }))
      } : null)
      showSuccess('Comment deleted successfully!')
    } catch (error) {
      console.error('Failed to delete comment:', error)
    }
  }

  return (
    <div className="space-y-3">
      {commentsToShow.map((comment: any) => (
        <div key={comment.id} className="flex gap-3">
          <img 
            src={comment.author.avatar_url} 
            alt={comment.author.name}
            className="w-8 h-8 rounded-full"
            onError={(e) => {
              // console.log('Avatar failed to load:', comment.author.avatar_url)
              e.currentTarget.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(comment.author?.name || 'User')}&backgroundColor=b6e3f4`
            }}
          />

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-sm">{comment.author.name}</span>
              <span className="text-xs text-muted-foreground">
                {new Date(comment.createdAt).toLocaleDateString()}
              </span>
              {comment.userCanEdit && (
                <div className="flex gap-1">
                  <Button
                    type="button" // 🟢 FIX: Explicit button type
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      setEditingComment({ id: comment.id, content: comment.content })
                    }}
                  >
                    <Edit className="w-3 h-3" />
                  </Button>
                  <Button
                    type="button" // 🟢 FIX: Explicit button type
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0 text-destructive"
                    onClick={(e) => handleDeleteComment(e, comment.id)}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              )}
            </div>
            
            {/* 🟢 FIX: Wrap edit form to prevent accidental submits */}
            {editingComment?.id === comment.id ? (
              <form 
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSaveEdit()
                }}
                className="space-y-2"
              >
                <Textarea
                  value={getEditingCommentContent()}
                  onChange={(e) => handleEditingCommentChange(e.target.value)}
                  className="min-h-[60px]"
                />
                <div className="flex gap-2">
                  <Button 
                    type="submit" 
                    size="sm"
                  >
                    Save
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setEditingComment(null)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <p className="text-sm break-words">{comment.content}</p>
            )}
          </div>
        </div>
      ))}

      {feature.comments.length > 3 && (
        <Button 
          type="button" // 🟢 FIX: Explicit button type
          variant="ghost" 
          size="sm" 
          className="text-xs" 
          onClick={() => toggleComments(feature.id)}
        >
          {isExpanded ? 'Show less' : `View ${remainingComments} more comment${remainingComments !== 1 ? 's' : ''}`}
        </Button>
      )}
    </div>
  )
}